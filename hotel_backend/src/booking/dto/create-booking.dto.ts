import { IsInt, IsOptional, Matches, Max, Min } from 'class-validator';

const DATE_MESSAGE = 'Дата должна быть в формате ГГГГ-ММ-ДД';

export class CreateBookingDto {
  @IsInt({ message: 'Идентификатор номера должен быть целым числом' })
  room_id: number;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: DATE_MESSAGE })
  check_in: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: DATE_MESSAGE })
  check_out: string;

  @IsInt({ message: 'Количество гостей должно быть целым числом' })
  @Min(1, { message: 'Количество гостей должно быть не меньше 1' })
  @Max(20, { message: 'Количество гостей не может быть больше 20' })
  guests_count: number;

  // Только для администратора: на кого оформляется бронь. Гость бронирует на себя
  @IsOptional()
  @IsInt({ message: 'Идентификатор гостя должен быть целым числом' })
  guest_id?: number;
}
