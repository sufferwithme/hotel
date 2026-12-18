// Правила проверки полей: повторяют DTO на сервере (регистрация, гости)

export const PHONE_PATTERN = /^\+?[0-9\s()-]{10,20}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const PHONE_ERROR = 'Укажите телефон в формате +79991234567'

export function isPhone(value: string): boolean {
  return PHONE_PATTERN.test(value)
}

export function isEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value)
}

// Проверка обязательного текстового поля с ограничением длины.
// Возвращает текст ошибки или пустую строку, если поле заполнено верно
export function checkRequired(value: string, label: string, max: number): string {
  if (!value) return `${label}: обязательное поле`
  if (value.length > max) return `${label}: не длиннее ${max} символов`
  return ''
}

// Необязательное текстовое поле
export function checkOptional(value: string, label: string, max: number): string {
  return value.length > max ? `${label}: не длиннее ${max} символов` : ''
}
