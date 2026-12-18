// Фильтры каталога номеров: хранятся в адресной строке, поэтому все значения — строки
export interface RoomFilters {
  search: string
  categoryId: string
  guests: string
  checkIn: string
  checkOut: string
  minPrice: string
  maxPrice: string
  sort: string
}
