import { IsOptional, IsString } from 'class-validator';

export class GuestQueryDto {
  // Поиск по фамилии, имени или телефону
  @IsOptional()
  @IsString()
  search?: string;
}
