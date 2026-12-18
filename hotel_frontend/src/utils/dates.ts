// Даты в приложении хранятся строками «ГГГГ-ММ-ДД» (так их принимает и возвращает сервер)

// Сегодняшняя дата в часовом поясе пользователя
export function todayString(): string {
  return new Date().toLocaleDateString('sv-SE')
}

// Строка «ГГГГ-ММ-ДД» → дата в UTC (без влияния часового пояса)
function toUtc(value: string): number {
  const [year, month, day] = value.split('-').map(Number)
  return Date.UTC(year!, month! - 1, day)
}

// Количество ночей между заездом и выездом
export function countNights(checkIn: string, checkOut: string): number {
  return Math.round((toUtc(checkOut) - toUtc(checkIn)) / 86_400_000)
}

// Следующий день после указанной даты
export function nextDay(value: string): string {
  const date = new Date(toUtc(value) + 86_400_000)
  return date.toISOString().slice(0, 10)
}

// Периоды [заезд; выезд) пересекаются, если один начинается раньше окончания другого и наоборот.
// Те же условия проверяет сервер при создании брони
export function periodsOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return aStart < bEnd && aEnd > bStart
}
