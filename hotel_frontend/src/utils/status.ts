import type { BookingStatus } from '@/types/api'

// Все статусы брони и переходы между ними (повторяют правила сервера)
export const BOOKING_STATUSES: BookingStatus[] = [
  'Ожидает',
  'Подтверждено',
  'Отменено',
  'Завершено',
]

export const NEXT_STATUSES: Record<BookingStatus, BookingStatus[]> = {
  Ожидает: ['Подтверждено', 'Отменено'],
  Подтверждено: ['Завершено', 'Отменено'],
  Отменено: [],
  Завершено: [],
}

// Класс цвета значка статуса (стили в hotel.css)
export function statusClass(status: BookingStatus): string {
  switch (status) {
    case 'Ожидает':
      return 'status-pending'
    case 'Подтверждено':
      return 'status-confirmed'
    case 'Завершено':
      return 'status-done'
    default:
      return 'status-cancelled'
  }
}
