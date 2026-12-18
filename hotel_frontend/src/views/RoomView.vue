<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import AvailabilityCalendar from '@/components/AvailabilityCalendar.vue'
import RoomImage from '@/components/RoomImage.vue'
import { createBooking } from '@/api/bookings'
import { getBusyPeriods, getRoom } from '@/api/rooms'
import { useRequest } from '@/composables/useRequest'
import { useAuthStore } from '@/stores/auth'
import type { BusyPeriod } from '@/types/api'
import { countNights, nextDay, periodsOverlap, todayString } from '@/utils/dates'
import { getErrorMessage } from '@/utils/errors'
import { formatDate, formatPrice, plural } from '@/utils/format'

const props = defineProps<{
  id: number
}>()

const auth = useAuthStore()
const route = useRoute()

const { data: room, loading, error, run: loadRoom } = useRequest(getRoom)
const busy = ref<BusyPeriod[]>([])

// Даты и число гостей могут прийти из каталога: /rooms/1?checkIn=...&checkOut=...&guests=2
function queryString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

const form = reactive({
  check_in: queryString(route.query.checkIn),
  check_out: queryString(route.query.checkOut),
  guests_count: Number(queryString(route.query.guests)) || 1,
})

const submitted = ref(false)
const sending = ref(false)
const serverError = ref('')
const success = ref('')

async function loadBusy() {
  try {
    busy.value = await getBusyPeriods(props.id)
  } catch {
    // Подсказка о занятых датах необязательна: окончательную проверку делает сервер
    busy.value = []
  }
}

// Загрузка номера и занятых периодов при открытии и при смене номера
watch(
  () => props.id,
  () => {
    loadRoom(props.id)
    loadBusy()
  },
  { immediate: true },
)

const nights = computed(() =>
  form.check_in && form.check_out && form.check_out > form.check_in
    ? countNights(form.check_in, form.check_out)
    : 0,
)

const totalPrice = computed(() =>
  room.value?.category ? nights.value * room.value.category.price_per_night : 0,
)

// Бронь, с которой пересекается выбранный период (проверка до отправки на сервер)
const conflict = computed(() => {
  if (!form.check_in || !form.check_out || form.check_out <= form.check_in) {
    return undefined
  }
  return busy.value.find((period) =>
    periodsOverlap(form.check_in, form.check_out, period.check_in, period.check_out),
  )
})

// Правила проверки повторяют CreateBookingDto и BookingService на сервере
const errors = computed(() => {
  const result: Partial<Record<'check_in' | 'check_out' | 'guests_count' | 'period', string>> = {}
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
  const capacity = room.value?.category?.capacity ?? 1
  if (!Number.isInteger(form.guests_count) || form.guests_count < 1) {
    result.guests_count = 'Количество гостей: целое число не меньше 1'
  } else if (form.guests_count > capacity) {
    result.guests_count = `В номере могут проживать не более ${capacity} гостей`
  }
  if (conflict.value) {
    result.period = `Номер занят с ${formatDate(conflict.value.check_in)} по ${formatDate(conflict.value.check_out)}`
  }
  return result
})

async function submit() {
  submitted.value = true
  serverError.value = ''
  success.value = ''
  if (Object.keys(errors.value).length > 0 || !room.value) {
    return
  }
  sending.value = true
  try {
    const booking = await createBooking({
      room_id: room.value.id,
      check_in: form.check_in,
      check_out: form.check_out,
      guests_count: form.guests_count,
    })
    success.value = `Бронь № ${booking.id} оформлена: ${formatDate(booking.check_in)} — ${formatDate(booking.check_out)}, ${formatPrice(booking.total_price)}. Статус: «${booking.status}».`
    submitted.value = false
    form.check_in = ''
    form.check_out = ''
    await loadBusy()
  } catch (e) {
    serverError.value = getErrorMessage(e)
    // Возможно, номер заняли только что: обновляем занятые периоды
    await loadBusy()
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <div class="page container">
    <p class="breadcrumbs"><RouterLink to="/rooms">Все номера</RouterLink></p>

    <p v-if="error" class="alert alert-error">{{ error }}</p>
    <p v-else-if="loading && !room" class="muted">Загрузка…</p>

    <div v-else-if="room" class="room-layout">
      <div class="room-main">
        <RoomImage :src="room.url_image" :alt="`Номер ${room.number}`" :label="room.number" />

        <div>
          <div class="room-title">
            <h1>{{ room.category?.name }}</h1>
            <span class="muted">номер {{ room.number }}</span>
          </div>
          <p v-if="room.category" class="room-meta muted">
            {{ room.floor }} этаж, до {{ room.category.capacity }} гостей
          </p>
          <p v-if="room.description" class="description">{{ room.description }}</p>
          <p v-else-if="room.category?.description" class="description">
            {{ room.category.description }}
          </p>
        </div>

        <AvailabilityCalendar
          v-model:check-in="form.check_in"
          v-model:check-out="form.check_out"
          :busy="busy"
        />
      </div>

      <aside class="panel room-aside">
        <p v-if="room.category" class="product-price">
          {{ formatPrice(room.category.price_per_night) }}
          <span class="muted"> за ночь</span>
        </p>

        <!-- Бронирование: только для гостя -->
        <form
          v-if="auth.hasRole('Гость') && room.is_active"
          class="form"
          novalidate
          @submit.prevent="submit"
        >
          <p v-if="success" class="alert alert-success">
            {{ success }} <RouterLink to="/my-bookings">Мои брони</RouterLink>
          </p>
          <p v-if="serverError" class="alert alert-error">{{ serverError }}</p>
          <p v-if="submitted && errors.period" class="alert alert-error">{{ errors.period }}</p>

          <div class="form-row">
            <label class="field">
              Заезд
              <input
                v-model="form.check_in"
                type="date"
                class="input"
                :class="{ invalid: submitted && errors.check_in }"
                :min="todayString()"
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
                :min="form.check_in ? nextDay(form.check_in) : todayString()"
              />
              <span v-if="submitted && errors.check_out" class="field-error">
                {{ errors.check_out }}
              </span>
            </label>
          </div>
          <label class="field">
            Количество гостей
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

          <p v-if="conflict" class="alert alert-error">
            Номер занят с {{ formatDate(conflict.check_in) }} по
            {{ formatDate(conflict.check_out) }}
          </p>
          <p v-if="nights > 0 && !conflict" class="booking-total">
            {{ nights }} {{ plural(nights, 'ночь', 'ночи', 'ночей') }}, итого
            <strong>{{ formatPrice(totalPrice) }}</strong>
          </p>

          <button class="btn btn-brass btn-wide" type="submit" :disabled="sending">
            {{ sending ? 'Бронирование…' : 'Забронировать' }}
          </button>
        </form>

        <p v-else-if="!room.is_active" class="alert alert-error">
          Номер временно недоступен для бронирования.
        </p>
        <p v-else-if="!auth.isAuthenticated" class="form">
          <span>Чтобы забронировать номер, войдите или создайте аккаунт.</span>
          <RouterLink
            class="btn btn-primary"
            :to="{ name: 'login', query: { redirect: route.fullPath } }"
          >
            Войти
          </RouterLink>
          <RouterLink class="btn" :to="{ name: 'register', query: { redirect: route.fullPath } }">
            Зарегистрироваться
          </RouterLink>
        </p>
        <p v-else class="muted">
          Администратор оформляет брони в разделе «Управление — Брони» от имени гостя.
        </p>
      </aside>
    </div>
  </div>
</template>
