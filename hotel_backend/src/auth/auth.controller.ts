import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { AuthGuard } from './guards/auth.guard.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import type { JwtPayload } from './interfaces/jwt-payload.interface.js';

@ApiTags('Аутентификация')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @ApiOperation({ summary: 'Регистрация нового пользователя' })
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @ApiOperation({ summary: 'Вход: возвращает токен доступа' })
  @HttpCode(HttpStatus.OK) // вход не создаёт новую запись, поэтому код 200, а не 201
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  // JwtPayload — интерфейс, поэтому выше он импортирован через «import type».
  // Для типов параметров с декораторами это обязательно, иначе будет ошибка компиляции
  @ApiOperation({ summary: 'Данные текущего пользователя' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard) // маршрут доступен только с действительным токеном
  @Get('profile')
  profile(@CurrentUser() user: JwtPayload) {
    return this.usersService.findById(user.sub);
  }
}
