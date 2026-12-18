import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Расширение файла определяется по MIME-типу, а не по имени, присланному клиентом
const EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

@Injectable()
export class UploadService {
  // Каталог для фотографий номеров (относительно корня проекта)
  private readonly roomsDir = join(process.cwd(), 'uploads', 'rooms');

  // Сохранение изображения на диск. Возвращает адрес, который записывается в room.url_image
  async saveRoomImage(file: Express.Multer.File): Promise<string> {
    const fileName = `${randomUUID()}${EXTENSIONS[file.mimetype] ?? '.jpg'}`;
    await mkdir(this.roomsDir, { recursive: true }); // создать каталог, если его нет
    await writeFile(join(this.roomsDir, fileName), file.buffer);
    return `/uploads/rooms/${fileName}`;
  }

  // Удаление изображения по адресу вида /uploads/rooms/<имя файла>
  async removeRoomImage(url: string | null | undefined): Promise<void> {
    if (!url || !url.startsWith('/uploads/rooms/')) {
      return;
    }
    const fileName = url.split('/').pop()!;
    try {
      await unlink(join(this.roomsDir, fileName));
    } catch {
      // файл уже удалён — ничего не делаем
    }
  }
}
