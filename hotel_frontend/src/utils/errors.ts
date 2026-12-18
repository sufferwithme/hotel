import { isAxiosError } from 'axios'
import type { ApiError } from '@/types/api'

// Текст ошибки для пользователя
export function getErrorMessage(error: unknown): string {
  // Ошибка не связана с запросом (например, ошибка в коде)
  if (!isAxiosError<ApiError>(error)) {
    return error instanceof Error ? error.message : 'Неизвестная ошибка'
  }

  // Сервер не ответил (нет сети) или прокси Vite не смог связаться с бэкендом (502-504):
  // скорее всего, бэкенд не запущен
  const status = error.response?.status
  if (!error.response || status === 502 || status === 503 || status === 504) {
    return 'Сервер недоступен. Проверьте, что серверная часть запущена.'
  }

  // NestJS возвращает { statusCode, message, error }; message — строка или массив строк
  const message = error.response.data?.message
  if (Array.isArray(message)) {
    return message.join('. ')
  }
  return message || `Ошибка ${status}`
}
