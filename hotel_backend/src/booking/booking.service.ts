import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Op } from 'sequelize';
import type { WhereOptions } from 'sequelize';
import { Booking } from './booking.model.js';
import { overlapWhere } from './booking-overlap.js';
import { Room } from '../room/room.model.js';
import { Category } from '../category/category.model.js';
import { Guest } from '../guests/guest.model.js';
import { GuestsService } from '../guests/guests.service.js';
import { BookingStatus } from '../common/enums/booking-status.enum.js';
import { Role } from '../common/enums/role.enum.js';
import {
  assertPeriod,
  countNights,
  isValidDate,
  todayString,
} from '../common/utils/dates.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { BookingQueryDto } from './dto/booking-query.dto.js';

// Допустимые переходы между статусами. Из конечных статусов выйти нельзя,
// поэтому отменённая бронь не может «ожить» и создать пересечение дат
const TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  [BookingStatus.Pending]: [BookingStatus.Confirmed, BookingStatus.Cancelled],
  [BookingStatus.Confirmed]: [BookingStatus.Completed, BookingStatus.Cancelled],
  [BookingStatus.Cancelled]: [],
  [BookingStatus.Completed]: [],
};

@Injectable()
export class BookingService {
  constructor(
    @InjectModel(Booking)
    private readonly bookingModel: typeof Booking,
    @InjectModel(Room)
    private readonly roomModel: typeof Room,
    @InjectModel(Category)
    private readonly categoryModel: typeof Category,
    private readonly guestsService: GuestsService,
    // Объект Sequelize нужен для транзакций
    private readonly sequelize: Sequelize,
  ) {}

  // Создание брони с проверкой пересечения дат
  async create(dto: CreateBookingDto, user: JwtPayload): Promise<Booking> {
    assertPeriod(dto.check_in, dto.check_out);
    if (dto.check_in < todayString()) {
      throw new BadRequestException('Дата заезда не может быть в прошлом');
    }
    const guestId = await this.resolveGuestId(dto, user);

    // Вся проверка и создание брони выполняются в одной транзакции
    const created = await this.sequelize.transaction(async (transaction) => {
      // Блокируем строку номера: одновременные заявки на один номер выполняются по очереди,
      // иначе две заявки могли бы одновременно пройти проверку и создать пересечение
      const room = await this.roomModel.findByPk(dto.room_id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!room) {
        throw new NotFoundException(`Номер с id=${dto.room_id} не найден`);
      }
      if (!room.is_active) {
        throw new BadRequestException(
          'Номер снят с продажи и недоступен для бронирования',
        );
      }

      const category = await this.categoryModel.findByPk(room.category_id, {
        transaction,
      });
      if (!category) {
        throw new NotFoundException('Категория номера не найдена');
      }
      if (dto.guests_count > category.capacity) {
        throw new BadRequestException(
          `В номере категории «${category.name}» могут проживать не более ${category.capacity} гостей`,
        );
      }

      // Проверка пересечения дат: ищем активную бронь этого номера на тот же период
      const conflict = await this.bookingModel.findOne({
        where: {
          room_id: room.id,
          ...overlapWhere(dto.check_in, dto.check_out),
        },
        transaction,
      });
      if (conflict) {
        throw new ConflictException(
          `Номер занят: на эти даты уже есть бронь с ${conflict.check_in} по ${conflict.check_out}`,
        );
      }

      const nights = countNights(dto.check_in, dto.check_out);
      return this.bookingModel.create(
        {
          room_id: room.id,
          guest_id: guestId,
          check_in: dto.check_in,
          check_out: dto.check_out,
          guests_count: dto.guests_count,
          status: BookingStatus.Pending,
          // Округление до копеек
          total_price:
            Math.round(nights * category.price_per_night * 100) / 100,
        },
        { transaction },
      );
    });

    return this.findOne(created.id);
  }

  // Брони текущего гостя
  async findMy(user: JwtPayload): Promise<Booking[]> {
    const guest = await this.guestsService.findByUserId(user.sub);
    if (!guest) {
      return [];
    }
    return this.bookingModel.findAll({
      where: { guest_id: guest.id },
      include: [{ model: Room, include: [Category] }],
      order: [['check_in', 'DESC']],
    });
  }

  // Все брони с фильтрами и постраничным выводом (администратор)
  async findAll(query: BookingQueryDto) {
    const { status, roomId, dateFrom, dateTo, search } = query;
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const where: WhereOptions = {};
    if (status) where.status = status;
    if (roomId !== undefined) where.room_id = roomId;

    // Брони, пересекающиеся с периодом [dateFrom; dateTo)
    if (dateFrom && !isValidDate(dateFrom))
      throw new BadRequestException('Некорректная дата dateFrom');
    if (dateTo && !isValidDate(dateTo))
      throw new BadRequestException('Некорректная дата dateTo');
    if (dateFrom) where.check_out = { [Op.gt]: dateFrom };
    if (dateTo) where.check_in = { [Op.lt]: dateTo };

    const { count, rows } = await this.bookingModel.findAndCountAll({
      where,
      include: [
        { model: Room, include: [Category] },
        {
          model: Guest,
          required: Boolean(search),
          where: search
            ? { last_name: { [Op.like]: `%${search}%` } }
            : undefined,
        },
      ],
      order: [
        ['check_in', 'DESC'],
        ['id', 'DESC'],
      ],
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

  async findOne(id: number): Promise<Booking> {
    const booking = await this.bookingModel.findByPk(id, {
      include: [{ model: Room, include: [Category] }, Guest],
    });
    if (!booking) {
      throw new NotFoundException(`Бронь с id=${id} не найдена`);
    }
    return booking;
  }

  // Отмена своей брони гостем
  async cancel(id: number, user: JwtPayload): Promise<Booking> {
    const booking = await this.findOne(id);
    const guest = await this.guestsService.findByUserId(user.sub);

    if (!guest || booking.guest_id !== guest.id) {
      throw new ForbiddenException('Можно отменить только свою бронь');
    }
    return this.changeStatus(booking, BookingStatus.Cancelled);
  }

  // Изменение статуса брони администратором
  async updateStatus(id: number, status: BookingStatus): Promise<Booking> {
    const booking = await this.findOne(id);
    return this.changeStatus(booking, status);
  }

  private async changeStatus(
    booking: Booking,
    status: BookingStatus,
  ): Promise<Booking> {
    if (!TRANSITIONS[booking.status].includes(status)) {
      throw new BadRequestException(
        `Нельзя изменить статус «${booking.status}» на «${status}»`,
      );
    }
    await booking.update({ status });
    return this.findOne(booking.id);
  }

  // Определяет, на кого оформляется бронь
  private async resolveGuestId(
    dto: CreateBookingDto,
    user: JwtPayload,
  ): Promise<number> {
    if (user.role === Role.Admin) {
      if (dto.guest_id === undefined) {
        throw new BadRequestException(
          'Администратор должен указать гостя (guest_id)',
        );
      }
      const guest = await this.guestsService.findOne(dto.guest_id); // 404, если гостя нет
      return guest.id;
    }

    if (dto.guest_id !== undefined) {
      throw new ForbiddenException(
        'Бронировать за другого гостя может только администратор',
      );
    }
    const guest = await this.guestsService.findByUserId(user.sub);
    if (!guest) {
      throw new BadRequestException(
        'Для вашей учётной записи не заполнены данные гостя',
      );
    }
    return guest.id;
  }
}
