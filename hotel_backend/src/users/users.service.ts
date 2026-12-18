import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import type { Transaction } from 'sequelize';
import { Guest } from '../guests/guest.model.js';
import { User } from './user.model.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,
  ) {}

  // Поиск пользователя по id вместе с карточкой гостя (без пароля — действует DefaultScope)
  async findById(id: number): Promise<User> {
    const user = await this.userModel.findByPk(id, { include: [Guest] });
    if (!user) {
      throw new NotFoundException(`Пользователь с id=${id} не найден`);
    }
    return user;
  }

  // Поиск пользователя по логину ВМЕСТЕ с хешем пароля (нужно только при входе).
  // unscoped() отключает DefaultScope
  findByUsernameWithPassword(username: string): Promise<User | null> {
    return this.userModel.unscoped().findOne({ where: { username } });
  }

  // Проверка, занят ли логин
  async exists(username: string): Promise<boolean> {
    const count = await this.userModel.count({ where: { username } });
    return count > 0;
  }

  // Создание пользователя (пароль передаётся уже захешированным)
  create(data: Partial<User>, transaction?: Transaction): Promise<User> {
    return this.userModel.create({ ...data }, { transaction });
  }
}
