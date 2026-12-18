<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { createGuest, getGuests } from '@/api/guests'
import type { Guest, GuestData } from '@/types/api'
import { getErrorMessage } from '@/utils/errors'
import { checkOptional, checkRequired, isEmail, isPhone, PHONE_ERROR } from '@/utils/validators'

const guests = ref<Guest[]>([])
const search = ref('')
const loading = ref(true)
const error = ref('')
const message = ref('')

const form = reactive({ last_name: '', first_name: '', middle_name: '', phone: '', email: '' })
const submitted = ref(false)
const saving = ref(false)

async function load() {
  loading.value = true
  try {
    guests.value = await getGuests(search.value.trim())
    error.value = ''
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    loading.value = false
  }
}

onMounted(load)

// Правила проверки повторяют CreateGuestDto на сервере
const errors = computed(() => {
  const result: Partial<Record<keyof typeof form, string>> = {}
  const lastName = checkRequired(form.last_name, 'Фамилия', 50)
  if (lastName) result.last_name = lastName
  const firstName = checkRequired(form.first_name, 'Имя', 50)
  if (firstName) result.first_name = firstName
  const middleName = checkOptional(form.middle_name, 'Отчество', 50)
  if (middleName) result.middle_name = middleName
  if (!isPhone(form.phone)) result.phone = PHONE_ERROR
  if (form.email && !isEmail(form.email)) {
    result.email = 'Укажите корректный адрес электронной почты'
  } else if (form.email.length > 100) {
    result.email = 'Почта: не длиннее 100 символов'
  }
  return result
})

async function submit() {
  submitted.value = true
  error.value = ''
  message.value = ''
  if (Object.keys(errors.value).length > 0) {
    return
  }
  const data: GuestData = {
    last_name: form.last_name,
    first_name: form.first_name,
    phone: form.phone,
  }
  if (form.middle_name) data.middle_name = form.middle_name
  if (form.email) data.email = form.email

  saving.value = true
  try {
    await createGuest(data)
    message.value = 'Гость добавлен'
    Object.assign(form, { last_name: '', first_name: '', middle_name: '', phone: '', email: '' })
    submitted.value = false
    await load()
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="page container">
    <div class="admin-head">
      <h1>Гости</h1>
      <form class="inline-search" @submit.prevent="load">
        <input
          v-model="search"
          type="search"
          class="input"
          placeholder="Фамилия, имя или телефон"
        />
        <button class="btn" type="submit">Найти</button>
      </form>
    </div>
    <p v-if="error" class="alert alert-error">{{ error }}</p>
    <p v-if="message" class="alert alert-success">{{ message }}</p>

    <form class="panel form admin-form" novalidate @submit.prevent="submit">
      <h2>Новый гость (без учётной записи)</h2>
      <div class="form-row">
        <label class="field">
          Фамилия
          <input
            v-model.trim="form.last_name"
            class="input"
            :class="{ invalid: submitted && errors.last_name }"
          />
          <span v-if="submitted && errors.last_name" class="field-error">
            {{ errors.last_name }}
          </span>
        </label>
        <label class="field">
          Имя
          <input
            v-model.trim="form.first_name"
            class="input"
            :class="{ invalid: submitted && errors.first_name }"
          />
          <span v-if="submitted && errors.first_name" class="field-error">
            {{ errors.first_name }}
          </span>
        </label>
      </div>
      <div class="form-row">
        <label class="field">
          Отчество
          <input
            v-model.trim="form.middle_name"
            class="input"
            :class="{ invalid: submitted && errors.middle_name }"
          />
          <span v-if="submitted && errors.middle_name" class="field-error">
            {{ errors.middle_name }}
          </span>
        </label>
        <label class="field">
          Телефон
          <input
            v-model.trim="form.phone"
            class="input"
            placeholder="+79991234567"
            :class="{ invalid: submitted && errors.phone }"
          />
          <span v-if="submitted && errors.phone" class="field-error">{{ errors.phone }}</span>
        </label>
      </div>
      <label class="field">
        Почта
        <input
          v-model.trim="form.email"
          class="input"
          :class="{ invalid: submitted && errors.email }"
        />
        <span v-if="submitted && errors.email" class="field-error">{{ errors.email }}</span>
      </label>
      <div class="form-actions">
        <button class="btn btn-primary" type="submit" :disabled="saving">Добавить</button>
      </div>
    </form>

    <p v-if="loading" class="muted">Загрузка…</p>
    <div v-else-if="guests.length" class="panel table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>№</th>
            <th>ФИО</th>
            <th>Телефон</th>
            <th>Почта</th>
            <th>Учётная запись</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="guest in guests" :key="guest.id">
            <td>{{ guest.id }}</td>
            <td>{{ guest.last_name }} {{ guest.first_name }} {{ guest.middle_name }}</td>
            <td>{{ guest.phone }}</td>
            <td>{{ guest.email || '—' }}</td>
            <td>{{ guest.user_id ? 'есть' : 'нет' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="empty">Гостей не найдено.</p>
  </div>
</template>
