import { ref, shallowRef } from 'vue'
import { getErrorMessage } from '@/utils/errors'

// Composable: общая логика загрузки данных — результат, признак загрузки и ошибка.
// request — асинхронная функция, например getProducts.
// T — тип результата, Args — типы аргументов функции request
export function useRequest<T, Args extends unknown[]>(request: (...args: Args) => Promise<T>) {
  // shallowRef следит только за заменой значения целиком — для данных с сервера этого достаточно
  const data = shallowRef<T | null>(null)
  const loading = ref(false)
  const error = ref('')

  // Номер последнего запроса: ответ на устаревший запрос не должен затереть свежие данные
  let lastCall = 0

  async function run(...args: Args) {
    const call = ++lastCall
    loading.value = true
    error.value = ''
    try {
      const result = await request(...args)
      if (call === lastCall) {
        data.value = result
      }
    } catch (e) {
      if (call === lastCall) {
        data.value = null
        error.value = getErrorMessage(e)
      }
    } finally {
      if (call === lastCall) {
        loading.value = false
      }
    }
  }

  return { data, loading, error, run }
}
