import { IsEnum } from 'class-validator';
import { BookingStatus } from '../../common/enums/booking-status.enum.js';

export class UpdateStatusDto {
  @IsEnum(BookingStatus, {
    message: `Статус должен быть одним из значений: ${Object.values(BookingStatus).join(', ')}`,
  })
  status: BookingStatus;
}
