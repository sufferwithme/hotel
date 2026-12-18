import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { BookingController } from './booking.controller.js';
import { BookingService } from './booking.service.js';
import { Booking } from './booking.model.js';
import { Room } from '../room/room.model.js';
import { Category } from '../category/category.model.js';
import { GuestsModule } from '../guests/guests.module.js';

@Module({
  imports: [
    SequelizeModule.forFeature([Booking, Room, Category]),
    GuestsModule,
  ],
  controllers: [BookingController],
  providers: [BookingService],
})
export class BookingModule {}
