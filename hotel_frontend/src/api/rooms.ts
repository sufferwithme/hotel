import http from './http'
import type { BusyPeriod, Page, Room, RoomData, RoomQuery } from '@/types/api'

export async function getRooms(query: RoomQuery = {}): Promise<Page<Room>> {
  const response = await http.get<Page<Room>>('/rooms', { params: query })
  return response.data
}

export async function getRoom(id: number): Promise<Room> {
  const response = await http.get<Room>(`/rooms/${id}`)
  return response.data
}

// Периоды, в которые номер уже занят (для подсказки в форме бронирования)
export async function getBusyPeriods(id: number): Promise<BusyPeriod[]> {
  const response = await http.get<BusyPeriod[]>(`/rooms/${id}/busy`)
  return response.data
}

export async function createRoom(data: RoomData): Promise<Room> {
  const response = await http.post<Room>('/rooms', data)
  return response.data
}

export async function updateRoom(id: number, data: Partial<RoomData>): Promise<Room> {
  const response = await http.patch<Room>(`/rooms/${id}`, data)
  return response.data
}

export async function deleteRoom(id: number): Promise<void> {
  await http.delete(`/rooms/${id}`)
}
