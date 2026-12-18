import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { RoomController } from './room.controller.js';
import { RoomService } from './room.service.js';
import { Room } from './room.model.js';
import { Category } from '../category/category.model.js';
import { Booking } from '../booking/booking.model.js';
import { UploadModule } from '../upload/upload.module.js';

@Module({
  imports: [
    SequelizeModule.forFeature([Room, Category, Booking]),
    UploadModule,
  ],
  controllers: [RoomController],
  providers: [RoomService],
})
export class RoomModule {}
