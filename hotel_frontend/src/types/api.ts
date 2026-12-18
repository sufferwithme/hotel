// Типы данных, которые возвращает серверная часть (проект hotel-backend).
// Поля совпадают с моделями Sequelize и DTO бэкенда

// Роли пользователей (значения совпадают с ENUM в базе данных)
export type Role = 'Гость' | 'Администратор'

export type BookingStatus = 'Ожидает' | 'Подтверждено' | 'Отменено' | 'Завершено'

export interface Category {
  id: number
  name: string
  description: string
  capacity: number
  price_per_night: number
}

// Тело POST /categories и PATCH /categories/:id
export interface CategoryData {
  name: string
  description: string
  capacity: number
  price_per_night: number
}

export interface Room {
  id: number
  number: string
  floor: number
  category_id: number
  description: string | null
  url_image: string | null
  is_active: boolean
  category?: Category
}

// Тело POST /rooms и PATCH /rooms/:id
export interface RoomData {
  number: string
  floor: number
  category_id: number
  description?: string
  url_image?: string
  is_active: boolean
}

export type RoomSort = 'price_asc' | 'price_desc' | 'number_asc'

// Параметры GET /rooms (RoomQueryDto на сервере)
export interface RoomQuery {
  search?: string
  categoryId?: number
  minPrice?: number
  maxPrice?: number
  guests?: number
  checkIn?: string
  checkOut?: string
  includeInactive?: boolean
  sort?: RoomSort
  page?: number
  limit?: number
}

// Страница списка и данные для постраничного вывода (номера, брони)
export interface Page<T> {
  items: T[]
  total: number
  page: number
  limit: number
  pages: number
}

// Занятый период номера: GET /rooms/:id/busy
export interface BusyPeriod {
  check_in: string
  check_out: string
}

export interface Guest {
  id: number
  user_id: number | null
  last_name: string
  first_name: string
  middle_name: string | null
  phone: string
  email: string | null
}

// Тело POST /guests (гость без учётной записи)
export interface GuestData {
  last_name: string
  first_name: string
  middle_name?: string
  phone: string
  email?: string
}

export interface Booking {
  id: number
  room_id: number
  guest_id: number
  check_in: string
  check_out: string
  guests_count: number
  status: BookingStatus
  total_price: number
  created_at: string
  room?: Room
  guest?: Guest
}

// Тело POST /bookings (guest_id указывает только администратор)
export interface BookingData {
  room_id: number
  check_in: string
  check_out: string
  guests_count: number
  guest_id?: number
}

// Параметры GET /bookings (BookingQueryDto на сервере)
export interface BookingQuery {
  status?: BookingStatus
  roomId?: number
  dateFrom?: string
  dateTo?: string
  search?: string
  page?: number
  limit?: number
}

export interface User {
  id: number
  username: string
  role: Role
  created_at: string
  // Администратор может быть без карточки гостя
  guest: Guest | null
}

// Ответ POST /auth/login
export interface LoginResponse {
  access_token: string
}

// Тело POST /auth/register (RegisterDto на сервере)
export interface RegisterData {
  username: string
  password: string
  last_name: string
  first_name: string
  middle_name?: string
  phone: string
  email?: string
}

// Ответ POST /upload/image
export interface UploadResult {
  url: string
}

// Тело ответа NestJS с ошибкой
export interface ApiError {
  statusCode: number
  message: string | string[]
  error?: string
}
