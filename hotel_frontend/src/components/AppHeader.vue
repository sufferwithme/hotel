<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

function logout() {
  auth.logout()
  router.push('/')
}
</script>

<template>
  <header class="header">
    <div class="container header-inner">
      <RouterLink to="/" class="logo">Гостиница</RouterLink>
      <nav class="nav">
        <RouterLink to="/">Главная</RouterLink>
        <RouterLink to="/rooms">Номера</RouterLink>
        <RouterLink v-if="auth.hasRole('Гость')" to="/my-bookings">Мои брони</RouterLink>
      </nav>

      <div class="header-user">
        <template v-if="auth.isAuthenticated">
          <RouterLink to="/profile">{{ auth.displayName || 'Профиль' }}</RouterLink>
          <button class="btn btn-sm" type="button" @click="logout">Выйти</button>
        </template>
        <template v-else>
          <RouterLink to="/login">Вход</RouterLink>
          <RouterLink to="/register" class="btn btn-sm btn-primary">Регистрация</RouterLink>
        </template>
      </div>
    </div>

    <!-- Разделы администратора -->
    <div v-if="auth.isAdmin" class="subbar">
      <nav class="container subbar-inner">
        <span class="subbar-title">Управление</span>
        <RouterLink to="/admin/bookings">Брони</RouterLink>
        <RouterLink to="/admin/rooms">Номера</RouterLink>
        <RouterLink to="/admin/categories">Категории</RouterLink>
        <RouterLink to="/admin/guests">Гости</RouterLink>
      </nav>
    </div>
  </header>
</template>
