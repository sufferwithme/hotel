export enum BookingStatus {
  Pending = 'Ожидает',
  Confirmed = 'Подтверждено',
  Cancelled = 'Отменено',
  Completed = 'Завершено',
}

// Статусы, при которых бронь занимает номер. Именно они участвуют в проверке пересечения дат
export const ACTIVE_STATUSES: BookingStatus[] = [
  BookingStatus.Pending,
  BookingStatus.Confirmed,
];
