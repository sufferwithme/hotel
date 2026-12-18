import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { CategoryController } from './category.controller.js';
import { CategoryService } from './category.service.js';
import { Category } from './category.model.js';
import { Room } from '../room/room.model.js';

@Module({
  imports: [SequelizeModule.forFeature([Category, Room])],
  controllers: [CategoryController],
  providers: [CategoryService],
})
export class CategoryModule {}
