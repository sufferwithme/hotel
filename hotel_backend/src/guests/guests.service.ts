import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import type { Transaction } from 'sequelize';
import { Guest } from './guest.model.js';
import { CreateGuestDto } from './dto/create-guest.dto.js';
import { GuestQueryDto } from './dto/guest-query.dto.js';

@Injectable()
export class GuestsService {
  constructor(
    @InjectModel(Guest)
    private readonly guestModel: typeof Guest,
  ) {}

  // Список гостей с поиском по фамилии, имени и телефону
  findAll(query: GuestQueryDto): Promise<Guest[]> {
    const where: Record<string | symbol, unknown> = {};
    if (query.search) {
      const like = { [Op.like]: `%${query.search}%` };
      where[Op.or] = [
        { last_name: like },
        { first_name: like },
        { phone: like },
      ];
    }
    return this.guestModel.findAll({
      where,
      order: [
        ['last_name', 'ASC'],
        ['first_name', 'ASC'],
      ],
    });
  }

  async findOne(id: number): Promise<Guest> {
    const guest = await this.guestModel.findByPk(id);
    if (!guest) {
      throw new NotFoundException(`Гость с id=${id} не найден`);
    }
    return guest;
  }

  // Карточка гостя, связанная с учётной записью (null, если её нет)
  findByUserId(userId: number): Promise<Guest | null> {
    return this.guestModel.findOne({ where: { user_id: userId } });
  }

  // Создание гостя. user_id указывается при регистрации; администратор создаёт гостей без него
  create(
    dto: CreateGuestDto,
    userId: number | null = null,
    transaction?: Transaction,
  ): Promise<Guest> {
    return this.guestModel.create({ ...dto, user_id: userId }, { transaction });
  }
}
