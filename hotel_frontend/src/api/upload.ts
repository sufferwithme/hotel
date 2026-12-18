import http from './http'
import type { UploadResult } from '@/types/api'

// Загрузка фотографии номера: возвращает адрес файла на сервере
export async function uploadImage(file: File): Promise<string> {
  const form = new FormData()
  form.append('file', file)
  const response = await http.post<UploadResult>('/upload/image', form)
  return response.data.url
}
