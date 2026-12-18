import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { BookingService } from './booking.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateStatusDto } from './dto/update-status.dto.js';
import { BookingQueryDto } from './dto/booking-query.dto.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { Role } from '../common/enums/role.enum.js';

@ApiTags('Бронирования')
@ApiBearerAuth()
@UseGuards(AuthGuard, RolesGuard) // все маршруты контроллера требуют входа в систему
@Controller('bookings')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @ApiOperation({
    summary:
      'Создание брони с проверкой пересечения дат (гость, администратор)',
  })
  @Roles(Role.Guest, Role.Admin)
  @Post()
  create(@Body() dto: CreateBookingDto, @CurrentUser() user: JwtPayload) {
    return this.bookingService.create(dto, user);
  }

  @ApiOperation({ summary: 'Мои брони (гость)' })
  @Roles(Role.Guest)
  @Get('my')
  findMy(@CurrentUser() user: JwtPayload) {
    return this.bookingService.findMy(user);
  }

  @ApiOperation({
    summary: 'Все брони с фильтрами и постраничным выводом (администратор)',
  })
  @Roles(Role.Admin)
  @Get()
  findAll(@Query() query: BookingQueryDto) {
    return this.bookingService.findAll(query);
  }

  @ApiOperation({ summary: 'Отмена своей брони (гость)' })
  @Roles(Role.Guest)
  @Patch(':id/cancel')
  cancel(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.bookingService.cancel(id, user);
  }

  @ApiOperation({ summary: 'Изменение статуса брони (администратор)' })
  @Roles(Role.Admin)
  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.bookingService.updateStatus(id, dto.status);
  }
}
