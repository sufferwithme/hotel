import { SequelizeExceptionFilter } from './common/filters/sequelize-exception.filter.js';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.setGlobalPrefix('api');
  app.enableCors();

  // Глобальная валидация всех входящих данных по правилам, описанным в DTO
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // удалять из запроса свойства, которых нет в DTO
      forbidNonWhitelisted: true, // а лучше — возвращать ошибку 400, если такие свойства переданы
      transform: true, // преобразовывать входные данные в экземпляры классов DTO
    }),
  );

  app.useGlobalFilters(new SequelizeExceptionFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Гостиница API')
    .setDescription(
      'Серверная часть веб-приложения «Гостиница»: номера, категории, бронирования',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const documentFactory = () =>
    SwaggerModule.createDocument(app, swaggerConfig);

  // Документация будет доступна по адресу http://localhost:3000/api/docs
  SwaggerModule.setup('api/docs', app, documentFactory);

  app.useStaticAssets(join(process.cwd(), 'uploads'), { prefix: '/uploads/' });

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
