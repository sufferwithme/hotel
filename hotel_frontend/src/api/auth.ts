import http from './http'
import type { LoginResponse, RegisterData, User } from '@/types/api'

// Вход: сервер возвращает { access_token }
export async function login(username: string, password: string): Promise<LoginResponse> {
  const response = await http.post<LoginResponse>('/auth/login', { username, password })
  return response.data
}

export async function register(data: RegisterData): Promise<User> {
  const response = await http.post<User>('/auth/register', data)
  return response.data
}

// Данные текущего пользователя вместе с карточкой гостя (нужен токен)
export async function getProfile(): Promise<User> {
  const response = await http.get<User>('/auth/profile')
  return response.data
}
