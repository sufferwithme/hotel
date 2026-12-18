import { isAxiosError } from 'axios'
import type { Router } from 'vue-router'
import http from './http'
import { useAuthStore } from '@/stores/auth'

// Перехватчики (interceptors) axios: код, который выполняется для каждого запроса и ответа.
// Подключаются в main.ts после Pinia и маршрутизатора
export function setupInterceptors(router: Router) {
  const auth = useAuthStore()

  // Перед каждым запросом: добавить токен в заголовок Authorization
  http.interceptors.request.use((config) => {
    if (auth.token) {
      config.headers.Authorization = `Bearer ${auth.token}`
    }
    return config
  })

  // После каждого ответа: если токен недействителен или просрочен (401) — выйти
  http.interceptors.response.use(
    (response) => response,
    (error) => {
      if (isAxiosError(error) && error.response?.status === 401 && auth.token) {
        auth.logout()
        // Ответ мог прийти во время первого перехода после загрузки сайта, когда текущая
        // страница ещё не определена. Поэтому переход ко входу выполняется после router.isReady().
        // Без await: охранник маршрута сам может ждать этот запрос, и ожидание стало бы взаимным
        router.isReady().then(() => {
          const current = router.currentRoute.value
          if (current.meta.requiresAuth) {
            router.push({ name: 'login', query: { redirect: current.fullPath } })
          }
        })
      }
      // Ошибка передаётся дальше — в код, который выполнял запрос
      return Promise.reject(error)
    },
  )
}
