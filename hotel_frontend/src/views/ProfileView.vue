<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

function logout() {
  auth.logout()
  router.push('/')
}
</script>

<template>
  <div class="page container">
    <h1>Профиль</h1>
    <div v-if="auth.user" class="panel profile">
      <dl class="profile-data">
        <dt>Логин</dt>
        <dd>{{ auth.user.username }}</dd>
        <dt>Роль</dt>
        <dd>{{ auth.user.role }}</dd>
        <template v-if="auth.user.guest">
          <dt>ФИО</dt>
          <dd>
            {{ auth.user.guest.last_name }} {{ auth.user.guest.first_name }}
            {{ auth.user.guest.middle_name }}
          </dd>
          <dt>Телефон</dt>
          <dd>{{ auth.user.guest.phone }}</dd>
          <dt>Почта</dt>
          <dd>{{ auth.user.guest.email || '—' }}</dd>
        </template>
      </dl>
      <button class="btn" type="button" @click="logout">Выйти</button>
    </div>
  </div>
</template>
