import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CategoryModule } from './category/category.module.js';
import { RoomModule } from './room/room.module.js';
import { BookingModule } from './booking/booking.module.js';
import { GuestsModule } from './guests/guests.module.js';
import { UploadModule } from './upload/upload.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';

@Module({
  imports: [
    // Загружает переменные из файла .env.
    // isGlobal: true — ConfigService будет доступен во всех модулях без повторного импорта
    ConfigModule.forRoot({ isGlobal: true }),

    // Подключение к базе данных.
    // forRootAsync позволяет получить настройки из ConfigService через внедрение зависимостей
    SequelizeModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        // СУБД: 'mysql' или 'postgres' — задаётся в .env, остальной код от неё не зависит
        dialect: config.get<'mysql' | 'postgres'>('DB_DIALECT', 'mysql'),
        host: config.get<string>('DB_HOST'),
        port: Number(config.get('DB_PORT')),
        username: config.get<string>('DB_USER'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),

        // автоматически подключать модели, зарегистрированные в модулях через forFeature()
        autoLoadModels: true,

        // создавать в БД таблицы, которых ещё нет (существующие таблицы не изменяются)
        synchronize: true,

        // false — не выводить в консоль каждый SQL-запрос (true — удобно для отладки)
        logging: false,
      }),
    }),

    CategoryModule,

    RoomModule,

    BookingModule,

    GuestsModule,

    UploadModule,

    UsersModule,

    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
