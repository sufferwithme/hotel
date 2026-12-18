import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { Role } from '@/types/api'
import HomeView from '@/views/HomeView.vue'

// Поля meta, которые используются в маршрутах этого приложения
declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    // Страница только для авторизованных пользователей
    requiresAuth?: boolean
    // Страница только для неавторизованных (вход, регистрация)
    guestOnly?: boolean
    // Роли, которым разрешена страница (если не указано — любые)
    roles?: Role[]
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: 'Главная' } },
    {
      path: '/rooms',
      name: 'rooms',
      // Ленивая загрузка: код страницы скачивается при первом переходе на неё
      component: () => import('@/views/RoomsView.vue'),
      meta: { title: 'Номера' },
    },
    {
      // (\\d+) — параметр id может содержать только цифры
      path: '/rooms/:id(\\d+)',
      name: 'room',
      component: () => import('@/views/RoomView.vue'),
      // Параметр маршрута передаётся в компонент как свойство (prop) id
      props: (route) => ({ id: Number(route.params.id) }),
      meta: { title: 'Номер' },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { title: 'Вход', guestOnly: true },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/RegisterView.vue'),
      meta: { title: 'Регистрация', guestOnly: true },
    },
    {
      path: '/my-bookings',
      name: 'my-bookings',
      component: () => import('@/views/MyBookingsView.vue'),
      meta: { title: 'Мои брони', requiresAuth: true, roles: ['Гость'] },
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/ProfileView.vue'),
      meta: { title: 'Профиль', requiresAuth: true },
    },
    {
      path: '/admin/bookings',
      name: 'admin-bookings',
      component: () => import('@/views/admin/AdminBookingsView.vue'),
      meta: { title: 'Управление бронями', requiresAuth: true, roles: ['Администратор'] },
    },
    {
      path: '/admin/rooms',
      name: 'admin-rooms',
      component: () => import('@/views/admin/AdminRoomsView.vue'),
      meta: { title: 'Управление номерами', requiresAuth: true, roles: ['Администратор'] },
    },
    {
      path: '/admin/rooms/new',
      name: 'admin-room-new',
      component: () => import('@/views/admin/AdminRoomFormView.vue'),
      props: { id: null },
      meta: { title: 'Новый номер', requiresAuth: true, roles: ['Администратор'] },
    },
    {
      path: '/admin/rooms/:id(\\d+)/edit',
      name: 'admin-room-edit',
      component: () => import('@/views/admin/AdminRoomFormView.vue'),
      props: (route) => ({ id: Number(route.params.id) }),
      meta: { title: 'Редактирование номера', requiresAuth: true, roles: ['Администратор'] },
    },
    {
      path: '/admin/categories',
      name: 'admin-categories',
      component: () => import('@/views/admin/AdminCategoriesView.vue'),
      meta: { title: 'Категории номеров', requiresAuth: true, roles: ['Администратор'] },
    },
    {
      path: '/admin/guests',
      name: 'admin-guests',
      component: () => import('@/views/admin/AdminGuestsView.vue'),
      meta: { title: 'Гости', requiresAuth: true, roles: ['Администратор'] },
    },
    {
      path: '/forbidden',
      name: 'forbidden',
      component: () => import('@/views/ForbiddenView.vue'),
      meta: { title: 'Доступ запрещён' },
    },
    {
      // Любой другой адрес
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
      meta: { title: 'Страница не найдена' },
    },
  ],
  // При переходе на новую страницу прокручивать её в начало
  scrollBehavior() {
    return { top: 0 }
  },
})

// Охранник (navigation guard): выполняется перед каждым переходом.
// Возвращает адрес для перенаправления или ничего (переход разрешён)
router.beforeEach(async (to) => {
  const auth = useAuthStore()

  // При первом переходе дождаться загрузки профиля по сохранённому токену
  await auth.init()

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.guestOnly && auth.isAuthenticated) {
    return { name: 'home' }
  }
  // Роль пользователя не подходит для страницы
  if (to.meta.roles && !auth.hasRole(...to.meta.roles)) {
    return { name: 'forbidden' }
  }
})

// Заголовок вкладки браузера
router.afterEach((to) => {
  if (to.meta.title) {
    document.title = `${to.meta.title} — Гостиница`
  }
})

export default router
