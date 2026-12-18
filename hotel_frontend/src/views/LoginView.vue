<script setup lang="ts">
import { reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getErrorMessage } from '@/utils/errors'
import { getRedirectPath } from '@/utils/redirect'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const form = reactive({ username: '', password: '' })
const loading = ref(false)
const error = ref('')

async function submit() {
  loading.value = true
  error.value = ''
  try {
    await auth.login(form.username, form.password)
    // Возврат на страницу, с которой пользователя отправили на вход
    router.push(getRedirectPath(route))
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="page container auth-page">
    <form class="panel form" @submit.prevent="submit">
      <h1>Вход</h1>
      <p v-if="error" class="alert alert-error">{{ error }}</p>

      <label class="field">
        Логин
        <input v-model.trim="form.username" class="input" autocomplete="username" required />
      </label>
      <label class="field">
        Пароль
        <input
          v-model="form.password"
          class="input"
          type="password"
          autocomplete="current-password"
          required
        />
      </label>

      <button class="btn btn-primary" type="submit" :disabled="loading">
        {{ loading ? 'Вход…' : 'Войти' }}
      </button>

      <p class="muted">
        Нет аккаунта?
        <RouterLink :to="{ name: 'register', query: route.query }">Зарегистрируйтесь</RouterLink>
      </p>
    </form>
  </div>
</template>
