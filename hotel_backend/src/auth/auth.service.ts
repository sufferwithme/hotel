import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Sequelize } from 'sequelize-typescript';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service.js';
import { GuestsService } from '../guests/guests.service.js';
import { Role } from '../common/enums/role.enum.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import type { JwtPayload } from './interfaces/jwt-payload.interface.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly guestsService: GuestsService,
    private readonly jwtService: JwtService,
    // Объект Sequelize нужен для транзакций
    private readonly sequelize: Sequelize,
  ) {}

  // Регистрация: создаются учётная запись (роль «Гость») и карточка гостя.
  // Обе записи создаются в одной транзакции: либо обе, либо ни одной
  async register(dto: RegisterDto) {
    if (await this.usersService.exists(dto.username)) {
      throw new ConflictException(
        'Пользователь с таким логином уже существует',
      );
    }

    // Хеширование пароля. 10 — «стоимость» (количество раундов = 2^10)
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const { username, password: _password, ...guestData } = dto;

    const userId = await this.sequelize.transaction(async (transaction) => {
      const user = await this.usersService.create(
        { username, password: passwordHash, role: Role.Guest },
        transaction,
      );
      await this.guestsService.create(guestData, user.id, transaction);
      return user.id;
    });

    // Повторно получаем пользователя, чтобы в ответ не попал хеш пароля
    return this.usersService.findById(userId);
  }

  // Вход
  async login(dto: LoginDto) {
    const user = await this.usersService.findByUsernameWithPassword(
      dto.username,
    );

    // Одинаковое сообщение для «нет такого логина» и «неверный пароль»,
    // чтобы злоумышленник не мог узнать, какие логины существуют
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Неверный логин или пароль');
    }

    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
      role: user.role,
    };

    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}
