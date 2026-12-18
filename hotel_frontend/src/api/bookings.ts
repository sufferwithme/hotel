import http from './http'
import type { Booking, BookingData, BookingQuery, BookingStatus, Page } from '@/types/api'

// Создание брони: при пересечении дат сервер отвечает 409
export async function createBooking(data: BookingData): Promise<Booking> {
  const response = await http.post<Booking>('/bookings', data)
  return response.data
}

// Брони текущего гостя
export async function getMyBookings(): Promise<Booking[]> {
  const response = await http.get<Booking[]>('/bookings/my')
  return response.data
}

// Все брони (администратор)
export async function getBookings(query: BookingQuery = {}): Promise<Page<Booking>> {
  const response = await http.get<Page<Booking>>('/bookings', { params: query })
  return response.data
}

export async function cancelBooking(id: number): Promise<Booking> {
  const response = await http.patch<Booking>(`/bookings/${id}/cancel`)
  return response.data
}

export async function updateBookingStatus(id: number, status: BookingStatus): Promise<Booking> {
  const response = await http.patch<Booking>(`/bookings/${id}/status`, { status })
  return response.data
}
