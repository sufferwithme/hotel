import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateRoomDto {
  @IsString({ message: 'Номер должен быть строкой' })
  @IsNotEmpty({ message: 'Номер не может быть пустым' })
  @MaxLength(10, { message: 'Номер не может быть длиннее 10 символов' })
  number: string;

  @IsInt({ message: 'Этаж должен быть целым числом' })
  @Min(1, { message: 'Этаж должен быть не меньше 1' })
  @Max(50, { message: 'Этаж не может быть больше 50' })
  floor: number;

  @IsInt({ message: 'Идентификатор категории должен быть целым числом' })
  category_id: number;

  @IsOptional()
  @IsString({ message: 'Описание должно быть строкой' })
  @MaxLength(255, { message: 'Описание не может быть длиннее 255 символов' })
  description?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\/uploads\/rooms\/[\w-]+\.(jpg|png|webp)$/, {
    message: 'Фотографию нужно сначала загрузить через POST /api/upload/image',
  })
  url_image?: string;

  @IsOptional()
  @IsBoolean({ message: 'Признак доступности должен быть true или false' })
  is_active?: boolean;
}
