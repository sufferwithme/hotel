import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @IsString()
  @MinLength(3, { message: 'Логин должен содержать не менее 3 символов' })
  @MaxLength(50, { message: 'Логин не может быть длиннее 50 символов' })
  username: string;

  @IsString()
  @MinLength(6, { message: 'Пароль должен содержать не менее 6 символов' })
  @MaxLength(72, { message: 'Пароль не может быть длиннее 72 символов' })
  password: string;

  @IsString()
  @IsNotEmpty({ message: 'Укажите фамилию' })
  @MaxLength(50, { message: 'Фамилия не может быть длиннее 50 символов' })
  last_name: string;

  @IsString()
  @IsNotEmpty({ message: 'Укажите имя' })
  @MaxLength(50, { message: 'Имя не может быть длиннее 50 символов' })
  first_name: string;

  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'Отчество не может быть длиннее 50 символов' })
  middle_name?: string;

  @IsString()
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
