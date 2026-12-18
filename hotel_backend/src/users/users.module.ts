import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { UsersService } from './users.service.js';
import { User } from './user.model.js';

@Module({
  imports: [SequelizeModule.forFeature([User])],
  providers: [UsersService],
  // exports — UsersService будет доступен модулям, которые импортируют UsersModule
  exports: [UsersService],
})
export class UsersModule {}
