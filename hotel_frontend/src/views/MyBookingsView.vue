<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import StatusBadge from '@/components/StatusBadge.vue'
import { cancelBooking, getMyBookings } from '@/api/bookings'
import type { Booking } from '@/types/api'
import { getErrorMessage } from '@/utils/errors'
import { formatDate, formatPrice } from '@/utils/format'

const bookings = ref<Booking[]>([])
const loading = ref(true)
const error = ref('')
const message = ref('')

async function load() {
  try {
    bookings.value = await getMyBookings()
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    loading.value = false
  }
}

onMounted(load)

// Отменить можно бронь в статусе «Ожидает» или «Подтверждено»
function canCancel(booking: Booking): boolean {
  return booking.status === 'Ожидает' || booking.status === 'Подтверждено'
}

async function cancel(booking: Booking) {
  if (!window.confirm(`Отменить бронь № ${booking.id}?`)) {
    return
  }
  error.value = ''
  message.value = ''
  try {
    await cancelBooking(booking.id)
    message.value = `Бронь № ${booking.id} отменена`
    await load()
  } catch (e) {
    error.value = getErrorMessage(e)
  }
}
</script>

<template>
  <div class="page container">
    <h1>Мои брони</h1>
    <p v-if="error" class="alert alert-error">{{ error }}</p>
    <p v-if="message" class="alert alert-success">{{ message }}</p>
    <p v-if="loading" class="muted">Загрузка…</p>

    <div v-else-if="bookings.length" class="panel table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>№</th>
            <th>Номер</th>
            <th>Заезд</th>
            <th>Выезд</th>
            <th>Гостей</th>
            <th>Сумма</th>
            <th>Статус</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="booking in bookings" :key="booking.id">
            <td>{{ booking.id }}</td>
            <td>
              <RouterLink :to="{ name: 'room', params: { id: booking.room_id } }">
                {{ booking.room?.number }}
              </RouterLink>
              <span class="muted"> {{ booking.room?.category?.name }}</span>
            </td>
            <td>{{ formatDate(booking.check_in) }}</td>
            <td>{{ formatDate(booking.check_out) }}</td>
            <td>{{ booking.guests_count }}</td>
            <td>{{ formatPrice(booking.total_price) }}</td>
            <td><StatusBadge :status="booking.status" /></td>
            <td class="table-actions">
              <button
                v-if="canCancel(booking)"
                class="btn btn-sm btn-danger"
                type="button"
                @click="cancel(booking)"
              >
                Отменить
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="empty">
      У вас пока нет броней. <RouterLink to="/rooms">Подобрать номер</RouterLink>
    </p>
  </div>
</template>
