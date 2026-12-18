import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import type { Order, WhereOptions } from 'sequelize';
import { Room } from './room.model.js';
import { Category } from '../category/category.model.js';
import { Booking } from '../booking/booking.model.js';
import { overlapWhere } from '../booking/booking-overlap.js';
import { UploadService } from '../upload/upload.service.js';
import { ACTIVE_STATUSES } from '../common/enums/booking-status.enum.js';
import { assertPeriod, todayString } from '../common/utils/dates.js';
import { CreateRoomDto } from './dto/create-room.dto.js';
import { UpdateRoomDto } from './dto/update-room.dto.js';
import { RoomQueryDto } from './dto/room-query.dto.js';

@Injectable()
export class RoomService {
  constructor(
    @InjectModel(Room)
    private readonly roomModel: typeof Room,
    @InjectModel(Category)
    private readonly categoryModel: typeof Category,
    @InjectModel(Booking)
    private readonly bookingModel: typeof Booking,
    private readonly uploadService: UploadService,
  ) {}

  // Список номеров: поиск, фильтры, сортировка, постраничный вывод.
  // Если указан период, возвращаются только свободные на этот период номера
  async findAll(query: RoomQueryDto) {
    const {
      search,
      categoryId,
      minPrice,
      maxPrice,
      guests,
      checkIn,
      checkOut,
      includeInactive,
      sort,
    } = query;
    const page = query.page ?? 1;
    const limit = query.limit ?? 9;

    const where: WhereOptions = {};
    const andConditions: WhereOptions[] = [];

    if (!includeInactive) {
      where.is_active = true;
    }
    if (categoryId !== undefined) {
      where.category_id = categoryId;
    }
    if (search) {
      where[Op.or as unknown as string] = [
        { number: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
      ];
    }

    // Период: исключаем номера, у которых есть пересекающиеся активные брони
    if (checkIn || checkOut) {
      if (!checkIn || !checkOut) {
        throw new BadRequestException('Укажите обе даты: заезда и выезда');
      }
      assertPeriod(checkIn, checkOut);
      const busy = await this.bookingModel.findAll({
        attributes: ['room_id'],
        where: overlapWhere(checkIn, checkOut),
        group: ['room_id'],
        raw: true,
      });
      if (busy.length > 0) {
        andConditions.push({ id: { [Op.notIn]: busy.map((b) => b.room_id) } });
      }
    }
    if (andConditions.length > 0) {
      where[Op.and as unknown as string] = andConditions;
    }

    // Условия на категорию: цена и вместимость
    const categoryWhere: WhereOptions = {};
    if (minPrice !== undefined || maxPrice !== undefined) {
      categoryWhere.price_per_night = {
        ...(minPrice !== undefined && { [Op.gte]: minPrice }),
        ...(maxPrice !== undefined && { [Op.lte]: maxPrice }),
      };
    }
    if (guests !== undefined) {
      categoryWhere.capacity = { [Op.gte]: guests };
    }

    let order: Order = [['number', 'ASC']];
    if (sort === 'price_asc')
      order = [
        [{ model: Category, as: 'category' }, 'price_per_night', 'ASC'],
        ['number', 'ASC'],
      ];
    if (sort === 'price_desc')
      order = [
        [{ model: Category, as: 'category' }, 'price_per_night', 'DESC'],
        ['number', 'ASC'],
      ];

    const { count, rows } = await this.roomModel.findAndCountAll({
      where,
      include: [{ model: Category, where: categoryWhere, required: true }],
      order,
      limit,
      offset: (page - 1) * limit,
    });

    return {
      items: rows,
      total: count,
      page,
      limit,
      pages: Math.ceil(count / limit),
    };
  }

  async findOne(id: number): Promise<Room> {
    const room = await this.roomModel.findByPk(id, { include: [Category] });
    if (!room) {
      throw new NotFoundException(`Номер с id=${id} не найден`);
    }
    return room;
  }

  // Занятые периоды номера (будущие активные брони). Личные данные гостей не передаются
  async findBusyPeriods(id: number) {
    await this.findOne(id);
    return this.bookingModel.findAll({
      attributes: ['check_in', 'check_out'],
      where: {
        room_id: id,
        status: { [Op.in]: ACTIVE_STATUSES },
        check_out: { [Op.gt]: todayString() },
      },
      order: [['check_in', 'ASC']],
    });
  }

  async create(dto: CreateRoomDto): Promise<Room> {
    await this.assertCategoryExists(dto.category_id);
    return this.roomModel.create({ ...dto });
  }

  async update(id: number, dto: UpdateRoomDto): Promise<Room> {
    const room = await this.findOne(id);

    if (dto.category_id !== undefined) {
      await this.assertCategoryExists(dto.category_id);
    }
    // Старая фотография больше не нужна — удаляем файл
    if (dto.url_image && dto.url_image !== room.url_image) {
      await this.uploadService.removeRoomImage(room.url_image);
    }
    await room.update({ ...dto });
    return this.findOne(id);
  }

  // Удаление номера. Если по нему есть брони, удалять нельзя: номер можно снять с продажи
  async remove(id: number): Promise<{ message: string }> {
    const room = await this.findOne(id);
    const bookings = await this.bookingModel.count({ where: { room_id: id } });
    if (bookings > 0) {
      throw new ConflictException(
        'Нельзя удалить номер, по которому есть бронирования. Снимите его с продажи (is_active = false)',
      );
    }
    await this.uploadService.removeRoomImage(room.url_image);
    await room.destroy();
    return { message: `Номер с id=${id} удалён` };
  }

  private async assertCategoryExists(categoryId: number): Promise<void> {
    const category = await this.categoryModel.findByPk(categoryId);
    if (!category) {
      throw new NotFoundException('Категория не найдена');
    }
  }
}
