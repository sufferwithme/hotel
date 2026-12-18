<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import AppPagination from '@/components/AppPagination.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { createBooking, getBookings, updateBookingStatus } from '@/api/bookings'
import { getGuests } from '@/api/guests'
import { getRooms } from '@/api/rooms'
import { useRequest } from '@/composables/useRequest'
import type { Booking, BookingQuery, BookingStatus, Guest, Room } from '@/types/api'
import { todayString } from '@/utils/dates'
import { getErrorMessage } from '@/utils/errors'
import { formatDate, formatPrice } from '@/utils/format'
import { BOOKING_STATUSES, NEXT_STATUSES } from '@/utils/status'

const PAGE_SIZE = 10

// ----- Список броней с фильтрами и пагинацией -----
const filters = reactive({ status: '', search: '', dateFrom: '', dateTo: '' })
const page = ref(1)
const filterError = ref('')
const message = ref('')
const actionError = ref('')

const { data, loading, error, run } = useRequest(getBookings)

function load() {
  const query: BookingQuery = {
    status: (filters.status || undefined) as BookingStatus | undefined,
    search: filters.search.trim() || undefined,
    dateFrom: filters.dateFrom || undefined,
    dateTo: filters.dateTo || undefined,
    page: page.value,
    limit: PAGE_SIZE,
  }
  run(query)
}

function applyFilters() {
  filterError.value = ''
  if (filters.dateFrom && filters.dateTo && filters.dateTo < filters.dateFrom) {
    filterError.value = 'Конечная дата раньше начальной'
    return
  }
  page.value = 1
  load()
}

function resetFilters() {
  Object.assign(filters, { status: '', search: '', dateFrom: '', dateTo: '' })
  filterError.value = ''
  page.value = 1
  load()
}

watch(page, load)

async function changeStatus(booking: Booking, status: BookingStatus) {
  message.value = ''
  actionError.value = ''
  try {
    await updateBookingStatus(booking.id, status)
    message.value = `Бронь № ${booking.id}: статус «${status}»`
    load()
  } catch (e) {
    actionError.value = getErrorMessage(e)
  }
}

// ----- Новая бронь от имени гостя -----
const guests = ref<Guest[]>([])
const rooms = ref<Room[]>([])
const form = reactive({ guest_id: '', room_id: '', check_in: '', check_out: '', guests_count: 1 })
const submitted = ref(false)
const saving = ref(false)
const formError = ref('')

onMounted(async () => {
  load()
  try {
    guests.value = await getGuests()
    rooms.value = (await getRooms({ limit: 50, sort: 'number_asc' })).items
  } catch {
    // Без справочников форма создания брони останется пустой
  }
})

const errors = computed(() => {
  const result: Partial<Record<keyof typeof form, string>> = {}
  if (!form.guest_id) result.guest_id = 'Выберите гостя'
  if (!form.room_id) result.room_id = 'Выберите номер'
  if (!form.check_in) {
    result.check_in = 'Укажите дату заезда'
  } else if (form.check_in < todayString()) {
    result.check_in = 'Дата заезда не может быть в прошлом'
  }
  if (!form.check_out) {
    result.check_out = 'Укажите дату выезда'
  } else if (form.check_in && form.check_out <= form.check_in) {
    result.check_out = 'Дата выезда должна быть позже даты заезда'
  }
  if (!Number.isInteger(form.guests_count) || form.guests_count < 1) {
    result.guests_count = 'Количество гостей: целое число не меньше 1'
  }
  return result
})

async function submit() {
  submitted.value = true
  formError.value = ''
  message.value = ''
  if (Object.keys(errors.value).length > 0) {
    return
  }
  saving.value = true
  try {
    const booking = await createBooking({
      guest_id: Number(form.guest_id),
      room_id: Number(form.room_id),
      check_in: form.check_in,
      check_out: form.check_out,
      guests_count: form.guests_count,
    })
    message.value = `Бронь № ${booking.id} создана`
    Object.assign(form, { guest_id: '', room_id: '', check_in: '', check_out: '', guests_count: 1 })
    submitted.value = false
    load()
  } catch (e) {
    // Например, 409: номер занят на эти даты
    formError.value = getErrorMessage(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="page container">
    <div class="admin-head">
      <h1>Брони</h1>
    </div>

    <form class="panel form admin-form" novalidate @submit.prevent="submit">
      <h2>Новая бронь</h2>
      <p v-if="formError" class="alert alert-error">{{ formError }}</p>
      <div class="form-row">
        <label class="field">
          Гость
          <select
            v-model="form.guest_id"
            class="input"
            :class="{ invalid: submitted && errors.guest_id }"
          >
            <option value="">Выберите гостя</option>
            <option v-for="guest in guests" :key="guest.id" :value="String(guest.id)">
              {{ guest.last_name }} {{ guest.first_name }}, {{ guest.phone }}
            </option>
          </select>
          <span v-if="submitted && errors.guest_id" class="field-error">{{ errors.guest_id }}</span>
        </label>
        <label class="field">
          Номер
          <select
            v-model="form.room_id"
            class="input"
            :class="{ invalid: submitted && errors.room_id }"
          >
            <option value="">Выберите номер</option>
            <option v-for="room in rooms" :key="room.id" :value="String(room.id)">
              {{ room.number }} — {{ room.category?.name }}
            </option>
          </select>
          <span v-if="submitted && errors.room_id" class="field-error">{{ errors.room_id }}</span>
        </label>
      </div>
      <div class="form-row three">
        <label class="field">
          Заезд
          <input
            v-model="form.check_in"
            type="date"
            class="input"
            :min="todayString()"
            :class="{ invalid: submitted && errors.check_in }"
          />
          <span v-if="submitted && errors.check_in" class="field-error">
            {{ errors.check_in }}
          </span>
        </label>
        <label class="field">
          Выезд
          <input
            v-model="form.check_out"
            type="date"
            class="input"
            :class="{ invalid: submitted && errors.check_out }"
          />
          <span v-if="submitted && errors.check_out" class="field-error">
            {{ errors.check_out }}
          </span>
        </label>
        <label class="field">
          Гостей
          <input
            v-model.number="form.guests_count"
            type="number"
            min="1"
            class="input"
            :class="{ invalid: submitted && errors.guests_count }"
          />
          <span v-if="submitted && errors.guests_count" class="field-error">
            {{ errors.guests_count }}
          </span>
        </label>
      </div>
      <div class="form-actions">
        <button class="btn btn-primary" type="submit" :disabled="saving">Создать бронь</button>
      </div>
    </form>

    <form class="panel inline-filters" @submit.prevent="applyFilters">
      <select v-model="filters.status" class="input">
        <option value="">Все статусы</option>
        <option v-for="status in BOOKING_STATUSES" :key="status" :value="status">
          {{ status }}
        </option>
      </select>
      <input v-model="filters.search" type="search" class="input" placeholder="Фамилия гостя" />
      <input v-model="filters.dateFrom" type="date" class="input" title="Период: с" />
      <input v-model="filters.dateTo" type="date" class="input" title="Период: по" />
      <button class="btn" type="submit">Найти</button>
      <button class="btn" type="button" @click="resetFilters">Сбросить</button>
    </form>
    <p v-if="filterError" class="alert alert-error">{{ filterError }}</p>

    <p v-if="error" class="alert alert-error">{{ error }}</p>
    <p v-if="actionError" class="alert alert-error">{{ actionError }}</p>
    <p v-if="message" class="alert alert-success">{{ message }}</p>

    <template v-if="data">
      <div v-if="data.items.length" class="panel table-wrap" :class="{ loading }">
        <table class="table">
          <thead>
            <tr>
              <th>№</th>
              <th>Гость</th>
              <th>Номер</th>
              <th>Заезд</th>
              <th>Выезд</th>
              <th>Сумма</th>
              <th>Статус</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="booking in data.items" :key="booking.id">
              <td>{{ booking.id }}</td>
              <td>{{ booking.guest?.last_name }} {{ booking.guest?.first_name }}</td>
              <td>{{ booking.room?.number }}</td>
              <td>{{ formatDate(booking.check_in) }}</td>
              <td>{{ formatDate(booking.check_out) }}</td>
              <td>{{ formatPrice(booking.total_price) }}</td>
              <td><StatusBadge :status="booking.status" /></td>
              <td class="table-actions">
                <button
                  v-for="next in NEXT_STATUSES[booking.status]"
                  :key="next"
                  class="btn btn-sm"
                  :class="{ 'btn-danger': next === 'Отменено' }"
                  type="button"
                  @click="changeStatus(booking, next)"
                >
                  {{ next }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="empty">Броней не найдено.</p>
      <AppPagination :page="data.page" :pages="data.pages" @change="(n) => (page = n)" />
    </template>
    <p v-else-if="loading" class="muted">Загрузка…</p>
  </div>
</template>
