import axios from 'axios'

// Экземпляр axios с общими настройками для всех запросов к API.
// Адрес начинается с /api: в режиме разработки Vite перенаправляет такие запросы на бэкенд
const http = axios.create({
  baseURL: '/api',
})

export default http
