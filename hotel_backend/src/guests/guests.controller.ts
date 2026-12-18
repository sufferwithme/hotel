import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { GuestsService } from './guests.service.js';
import { CreateGuestDto } from './dto/create-guest.dto.js';
import { GuestQueryDto } from './dto/guest-query.dto.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../common/enums/role.enum.js';

@ApiTags('Гости')
@ApiBearerAuth()
@UseGuards(AuthGuard, RolesGuard)
@Roles(Role.Admin) // все маршруты контроллера доступны только администратору
@Controller('guests')
export class GuestsController {
  constructor(private readonly guestsService: GuestsService) {}

  @ApiOperation({
    summary:
      'Список гостей с поиском по фамилии, имени, телефону (администратор)',
  })
  @Get()
  findAll(@Query() query: GuestQueryDto) {
    return this.guestsService.findAll(query);
  }

  @ApiOperation({
    summary: 'Добавление гостя без учётной записи (администратор)',
  })
  @Post()
  create(@Body() dto: CreateGuestDto) {
    return this.guestsService.create(dto);
  }
}
