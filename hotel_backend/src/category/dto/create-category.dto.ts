import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateCategoryDto {
  @IsString({ message: 'Название должно быть строкой' })
  @IsNotEmpty({ message: 'Название не может быть пустым' })
  @MaxLength(50, { message: 'Название не может быть длиннее 50 символов' })
  name: string;

  @IsOptional()
  @IsString({ message: 'Описание должно быть строкой' })
  @MaxLength(255, { message: 'Описание не может быть длиннее 255 символов' })
  description?: string;

  @IsInt({ message: 'Вместимость должна быть целым числом' })
  @Min(1, { message: 'Вместимость должна быть не меньше 1' })
  @Max(20, { message: 'Вместимость не может быть больше 20' })
  capacity: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Цена должна быть числом (не более 2 знаков после запятой)' },
  )
  @Min(0.01, { message: 'Цена должна быть больше 0' })
  price_per_night: number;
}
