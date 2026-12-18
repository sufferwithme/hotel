import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { GuestsController } from './guests.controller.js';
import { GuestsService } from './guests.service.js';
import { Guest } from './guest.model.js';

@Module({
  imports: [SequelizeModule.forFeature([Guest])],
  controllers: [GuestsController],
  providers: [GuestsService],
  exports: [GuestsService],
})
export class GuestsModule {}
