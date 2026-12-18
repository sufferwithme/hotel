<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { RegisterData } from '@/types/api'
import { getErrorMessage } from '@/utils/errors'
import { getRedirectPath } from '@/utils/redirect'
import { checkOptional, checkRequired, isEmail, isPhone, PHONE_ERROR } from '@/utils/validators'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const form = reactive({
  username: '',
  password: '',
  passwordRepeat: '',
  last_name: '',
  first_name: '',
  middle_name: '',
  phone: '',
  email: '',
})

type FormErrors = Partial<Record<keyof typeof form, string>>

// Ошибки выводятся после первой попытки отправки
const submitted = ref(false)
const loading = ref(false)
const serverError = ref('')

// Правила проверки повторяют RegisterDto на сервере
const errors = computed<FormErrors>(() => {
  const result: FormErrors = {}
  if (form.username.length < 3 || form.username.length > 50) {
    result.username = 'Логин: от 3 до 50 символов'
  }
  if (form.password.length < 6 || form.password.length > 72) {
    result.password = 'Пароль: от 6 до 72 символов'
  }
  if (form.passwordRepeat !== form.password) {
    result.passwordRepeat = 'Пароли не совпадают'
  }
  const lastName = checkRequired(form.last_name, 'Фамилия', 50)
  if (lastName) result.last_name = lastName
  const firstName = checkRequired(form.first_name, 'Имя', 50)
  if (firstName) result.first_name = firstName
  const middleName = checkOptional(form.middle_name, 'Отчество', 50)
  if (middleName) result.middle_name = middleName
  if (!isPhone(form.phone)) {
    result.phone = PHONE_ERROR
  }
  if (form.email && !isEmail(form.email)) {
    result.email = 'Укажите корректный адрес электронной почты'
  } else if (form.email.length > 100) {
    result.email = 'Почта: не длиннее 100 символов'
  }
  return result
})

// Ошибка поля показывается только после первой попытки отправки
function errorOf(field: keyof typeof form): string | undefined {
  return submitted.value ? errors.value[field] : undefined
}

async function submit() {
  submitted.value = true
  serverError.value = ''
  if (Object.keys(errors.value).length > 0) {
    return
  }

  // На сервер отправляются только поля из RegisterData (без «Повтор пароля»)
  const data: RegisterData = {
    username: form.username,
    password: form.password,
    last_name: form.last_name,
    first_name: form.first_name,
    phone: form.phone,
  }
  // Пустые необязательные поля не отправляются
  if (form.middle_name) {
    data.middle_name = form.middle_name
  }
  if (form.email) {
    data.email = form.email
  }

  loading.value = true
  try {
    await auth.register(data)
    router.push(getRedirectPath(route))
  } catch (e) {
    serverError.value = getErrorMessage(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="page container auth-page">
    <form class="panel form" novalidate @submit.prevent="submit">
      <h1>Регистрация</h1>
      <p v-if="serverError" class="alert alert-error">{{ serverError }}</p>

      <label class="field">
        Логин
        <input
          v-model.trim="form.username"
          class="input"
          :class="{ invalid: errorOf('username') }"
          autocomplete="username"
        />
        <span v-if="errorOf('username')" class="field-error">{{ errorOf('username') }}</span>
      </label>

      <div class="form-row">
        <label class="field">
          Пароль
          <input
            v-model="form.password"
            class="input"
            :class="{ invalid: errorOf('password') }"
            type="password"
            autocomplete="new-password"
          />
          <span v-if="errorOf('password')" class="field-error">{{ errorOf('password') }}</span>
        </label>
        <label class="field">
          Повтор пароля
          <input
            v-model="form.passwordRepeat"
            class="input"
            :class="{ invalid: errorOf('passwordRepeat') }"
            type="password"
            autocomplete="new-password"
          />
          <span v-if="errorOf('passwordRepeat')" class="field-error">
            {{ errorOf('passwordRepeat') }}
          </span>
        </label>
      </div>

      <div class="form-row">
        <label class="field">
          Фамилия
          <input
            v-model.trim="form.last_name"
            class="input"
            :class="{ invalid: errorOf('last_name') }"
            autocomplete="family-name"
          />
          <span v-if="errorOf('last_name')" class="field-error">{{ errorOf('last_name') }}</span>
        </label>
        <label class="field">
          Имя
          <input
            v-model.trim="form.first_name"
            class="input"
            :class="{ invalid: errorOf('first_name') }"
            autocomplete="given-name"
          />
          <span v-if="errorOf('first_name')" class="field-error">{{ errorOf('first_name') }}</span>
        </label>
      </div>

      <label class="field">
        Отчество (необязательно)
        <input
          v-model.trim="form.middle_name"
          class="input"
          :class="{ invalid: errorOf('middle_name') }"
          autocomplete="additional-name"
        />
        <span v-if="errorOf('middle_name')" class="field-error">{{ errorOf('middle_name') }}</span>
      </label>

      <div class="form-row">
        <label class="field">
          Телефон
          <input
            v-model.trim="form.phone"
            class="input"
            :class="{ invalid: errorOf('phone') }"
            type="tel"
            placeholder="+79991234567"
            autocomplete="tel"
          />
          <span v-if="errorOf('phone')" class="field-error">{{ errorOf('phone') }}</span>
        </label>
        <label class="field">
          Почта (необязательно)
          <input
            v-model.trim="form.email"
            class="input"
            :class="{ invalid: errorOf('email') }"
            type="email"
            autocomplete="email"
          />
          <span v-if="errorOf('email')" class="field-error">{{ errorOf('email') }}</span>
        </label>
      </div>

      <button class="btn btn-primary" type="submit" :disabled="loading">
        {{ loading ? 'Регистрация…' : 'Зарегистрироваться' }}
      </button>

      <p class="muted">
        Уже есть аккаунт?
        <RouterLink :to="{ name: 'login', query: route.query }">Войдите</RouterLink>
      </p>
    </form>
  </div>
</template>
