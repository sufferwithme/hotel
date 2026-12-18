import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateGuestDto {
  @IsString({ message: 'Фамилия должна быть строкой' })
  @IsNotEmpty({ message: 'Укажите фамилию' })
  @MaxLength(50, { message: 'Фамилия не может быть длиннее 50 символов' })
  last_name: string;

  @IsString({ message: 'Имя должно быть строкой' })
  @IsNotEmpty({ message: 'Укажите имя' })
  @MaxLength(50, { message: 'Имя не может быть длиннее 50 символов' })
  first_name: string;

  @IsOptional()
  @IsString({ message: 'Отчество должно быть строкой' })
  @MaxLength(50, { message: 'Отчество не может быть длиннее 50 символов' })
  middle_name?: string;

  @IsString({ message: 'Телефон должен быть строкой' })
  @Matches(/^\+?[0-9\s()-]{10,20}$/, {
    message: 'Укажите телефон в формате +79991234567',
  })
  phone: string;

  @IsOptional()
  @IsEmail({}, { message: 'Укажите корректный адрес электронной почты' })
  @MaxLength(100, {
    message: 'Адрес электронной почты не может быть длиннее 100 символов',
  })
  email?: string;
}
