import {
  Controller,
  FileTypeValidator,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { UploadService } from './upload.service.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../common/enums/role.enum.js';

@ApiTags('Загрузка файлов')
@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @ApiOperation({
    summary:
      'Загрузка фотографии номера (jpg, png, webp, до 2 МБ; администратор)',
  })
  @ApiBearerAuth() // иначе Swagger не отправит токен вместе с файлом
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.Admin)
  // Описание формы для Swagger: поле file типа «файл»
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
      required: ['file'],
    },
  })
  @Post('image')
  // FileInterceptor читает файл из поля формы с именем «file» и сохраняет его в памяти
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(
    // ParseFilePipe проверяет файл ДО вызова метода: некорректный файл не попадёт на диск
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({
            maxSize: 2 * 1024 * 1024,
            message: 'Размер файла не должен превышать 2 МБ',
          }),
          new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp)$/ }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    const url = await this.uploadService.saveRoomImage(file);
    return { url };
  }
}
