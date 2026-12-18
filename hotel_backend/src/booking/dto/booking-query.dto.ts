import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { BookingStatus } from '../../common/enums/booking-status.enum.js';

const DATE_MESSAGE = 'Дата должна быть в формате ГГГГ-ММ-ДД';

export class BookingQueryDto {
  @IsOptional()
  @IsEnum(BookingStatus, { message: 'Неизвестный статус брони' })
  status?: BookingStatus;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  roomId?: number;

  // Брони, пересекающиеся с периодом [dateFrom; dateTo)
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: DATE_MESSAGE })
  dateFrom?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: DATE_MESSAGE })
  dateTo?: string;

  // Поиск по фамилии гостя
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number = 10;
}
