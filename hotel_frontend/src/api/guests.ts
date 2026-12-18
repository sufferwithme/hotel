import http from './http'
import type { Guest, GuestData } from '@/types/api'

export async function getGuests(search?: string): Promise<Guest[]> {
  const response = await http.get<Guest[]>('/guests', { params: { search: search || undefined } })
  return response.data
}

export async function createGuest(data: GuestData): Promise<Guest> {
  const response = await http.post<Guest>('/guests', data)
  return response.data
}
