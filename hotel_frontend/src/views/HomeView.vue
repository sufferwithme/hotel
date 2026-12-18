<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { getCategories } from '@/api/categories'
import { getRooms } from '@/api/rooms'
import RoomImage from '@/components/RoomImage.vue'
import type { Category } from '@/types/api'
import { nextDay, todayString } from '@/utils/dates'
import { getErrorMessage } from '@/utils/errors'
import { formatPrice } from '@/utils/format'

const router = useRouter()

const categories = ref<Category[]>([])
// Фото категории: фотография первого номера этой категории, у которого она есть
const photos = ref<Record<number, string>>({})
const loading = ref(true)
const error = ref('')

// Поиск по датам: данные передаются в каталог через адресную строку
const search = reactive({ checkIn: '', checkOut: '', guests: '' })
const searchError = ref('')

function submitSearch() {
  searchError.value = ''
  if (!search.checkIn || !search.checkOut) {
    searchError.value = 'Укажите даты заезда и выезда'
    return
  }
  if (search.checkIn < todayString()) {
    searchError.value = 'Дата заезда не может быть в прошлом'
    return
  }
  if (search.checkOut <= search.checkIn) {
    searchError.value = 'Дата выезда должна быть позже даты заезда'
    return
  }
  const guests = Number(search.guests)
  if (search.guests && (!Number.isInteger(guests) || guests < 1)) {
    searchError.value = 'Количество гостей: целое число не меньше 1'
    return
  }
  router.push({
    name: 'rooms',
    query: {
      checkIn: search.checkIn,
      checkOut: search.checkOut,
      guests: search.guests || undefined,
    },
  })
}

// Загрузка категорий, когда страница появилась на экране
onMounted(async () => {
  try {
    categories.value = await getCategories()
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    loading.value = false
  }
  // Фотографии нужны только для оформления: если номера не загрузились, остаются заглушки
  try {
    const rooms = await getRooms({ limit: 50 })
    for (const room of rooms.items) {
      if (room.url_image && !photos.value[room.category_id]) {
        photos.value[room.category_id] = room.url_image
      }
    }
  } catch {
    photos.value = {}
  }
})
</script>

<template>
  <div>
    <section class="hero">
      <div class="container">
        <h1>Найдите свободный номер на ваши даты</h1>
        <p>Укажите заезд и выезд — покажем только те номера, которые не заняты.</p>
      </div>
    </section>

    <div class="container">
      <section class="booking-bar">
        <form class="form" novalidate @submit.prevent="submitSearch">
          <p v-if="searchError" class="alert alert-error">{{ searchError }}</p>
          <label class="field">
            Заезд
            <input v-model="search.checkIn" type="date" class="input" :min="todayString()" />
          </label>
          <label class="field">
            Выезд
            <input
              v-model="search.checkOut"
              type="date"
              class="input"
              :min="search.checkIn ? nextDay(search.checkIn) : todayString()"
            />
          </label>
          <label class="field">
            Гостей
            <input v-model="search.guests" type="number" min="1" class="input" placeholder="1" />
          </label>
          <button class="btn btn-brass" type="submit">Найти номера</button>
        </form>
      </section>

      <h2 class="section-title">Категории номеров</h2>
      <p v-if="loading" class="muted">Загрузка…</p>
      <p v-else-if="error" class="alert alert-error">{{ error }}</p>
      <div v-else class="grid">
        <article v-for="category in categories" :key="category.id" class="product-card">
          <RouterLink
            :to="{ name: 'rooms', query: { categoryId: category.id } }"
            class="product-card-link"
          >
            <RoomImage
              :src="photos[category.id] ?? null"
              :alt="`Категория «${category.name}»`"
              :label="category.name"
            />
            <div class="product-card-body">
              <h3 class="product-card-name">{{ category.name }}</h3>
              <p class="product-card-category muted">
                {{ category.description || 'Описание не указано' }}, до
                {{ category.capacity }} гостей
              </p>
              <div class="product-card-bottom">
                <span class="price">{{ formatPrice(category.price_per_night) }}</span>
                <span class="muted">за ночь</span>
              </div>
            </div>
          </RouterLink>
        </article>
      </div>
    </div>
  </div>
</template>
