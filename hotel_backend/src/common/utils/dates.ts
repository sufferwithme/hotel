import { BadRequestException } from '@nestjs/common';

export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Проверка, что строка — существующая дата в формате ГГГГ-ММ-ДД (например, 2026-02-30 не пройдёт)
export function isValidDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

// Количество ночей между датами заезда и выезда
export function countNights(checkIn: string, checkOut: string): number {
  const ms =
    Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

// Сегодняшняя дата по местному времени сервера в формате ГГГГ-ММ-ДД
export function todayString(): string {
  return new Date().toLocaleDateString('sv-SE');
}

// Проверка периода: обе даты существуют, выезд позже заезда
export function assertPeriod(checkIn: string, checkOut: string): void {
  if (!isValidDate(checkIn) || !isValidDate(checkOut)) {
    throw new BadRequestException('Некорректная дата. Формат: ГГГГ-ММ-ДД');
  }
  if (checkOut <= checkIn) {
    throw new BadRequestException('Дата выезда должна быть позже даты заезда');
  }
}
