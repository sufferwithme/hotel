<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter, type LocationQueryRaw, type LocationQueryValue } from 'vue-router'
import AppPagination from '@/components/AppPagination.vue'
import RoomCard from '@/components/RoomCard.vue'
import RoomFilters from '@/components/RoomFilters.vue'
import { getCategories } from '@/api/categories'
import { getRooms } from '@/api/rooms'
import { useRequest } from '@/composables/useRequest'
import type { Category, RoomQuery, RoomSort } from '@/types/api'
import type { RoomFilters as Filters } from '@/types/filters'
import { plural } from '@/utils/format'

const PAGE_SIZE = 6

const route = useRoute()
const router = useRouter()

const categories = ref<Category[]>([])
const { data, loading, error, run } = useRequest(getRooms)

// Значение параметра адресной строки в виде строки.
// В адресе параметр может отсутствовать или повторяться (?a=1&a=2), поэтому берём первое значение
function queryValue(value: LocationQueryValue | LocationQueryValue[] | undefined): string {
  const first = Array.isArray(value) ? value[0] : value
  return first ?? ''
}

// Фильтры хранятся в адресной строке: /rooms?checkIn=2026-12-20&checkOut=2026-12-22&page=2
const filters = computed<Filters>(() => ({
  search: queryValue(route.query.search),
  categoryId: queryValue(route.query.categoryId),
  guests: queryValue(route.query.guests),
  checkIn: queryValue(route.query.checkIn),
  checkOut: queryValue(route.query.checkOut),
  minPrice: queryValue(route.query.minPrice),
  maxPrice: queryValue(route.query.maxPrice),
  sort: queryValue(route.query.sort),
}))

const page = computed(() => Number(queryValue(route.query.page)) || 1)

// Даты передаются на страницу номера, чтобы форма бронирования уже была заполнена
const bookingQuery = computed<LocationQueryRaw>(() => ({
  checkIn: filters.value.checkIn || undefined,
  checkOut: filters.value.checkOut || undefined,
  guests: filters.value.guests || undefined,
}))

// Параметры запроса к серверу: числа вместо строк, пустые значения не передаются
function toRoomQuery(f: Filters): RoomQuery {
  return {
    search: f.search || undefined,
    categoryId: f.categoryId ? Number(f.categoryId) : undefined,
    guests: f.guests ? Number(f.guests) : undefined,
    checkIn: f.checkIn || undefined,
    checkOut: f.checkOut || undefined,
    minPrice: f.minPrice ? Number(f.minPrice) : undefined,
    maxPrice: f.maxPrice ? Number(f.maxPrice) : undefined,
    sort: (f.sort || undefined) as RoomSort | undefined,
    page: page.value,
    limit: PAGE_SIZE,
  }
}

// Загрузка номеров при каждом изменении адресной строки
watch(
  () => route.query,
  () => run(toRoomQuery(filters.value)),
  { immediate: true },
)

onMounted(async () => {
  try {
    categories.value = await getCategories()
  } catch {
    // Без списка категорий фильтр просто будет пустым
  }
})

// Убираем пустые значения, чтобы адрес оставался коротким
function cleanQuery(query: LocationQueryRaw): LocationQueryRaw {
  return Object.fromEntries(
    Object.entries(query).filter(([, value]) => value !== '' && value !== undefined),
  )
}

// Изменение фильтров = переход на тот же адрес с новыми параметрами (первая страница)
function changeFilters(next: Filters) {
  router.push({ query: cleanQuery({ ...next }) })
}

function resetFilters() {
  router.push({ query: {} })
}

// Смена страницы: для первой страницы параметр page в адрес не добавляется
function changePage(value: number) {
  router.push({ query: cleanQuery({ ...route.query, page: value > 1 ? value : undefined }) })
}
</script>

<template>
  <div class="page container">
    <h1>Номера</h1>
    <div class="catalog">
      <RoomFilters
        :filters="filters"
        :categories="categories"
        @change="changeFilters"
        @reset="resetFilters"
      />

      <section>
        <p v-if="error" class="alert alert-error">{{ error }}</p>
        <template v-else-if="data">
          <p class="muted">
            Найдено: {{ data.total }} {{ plural(data.total, 'номер', 'номера', 'номеров') }}
            <template v-if="filters.checkIn && filters.checkOut">
              — свободные на выбранные даты
            </template>
          </p>
          <div v-if="data.items.length" class="grid" :class="{ loading }">
            <RoomCard
              v-for="room in data.items"
              :key="room.id"
              :room="room"
              :query="bookingQuery"
            />
          </div>
          <p v-else class="empty">По вашему запросу номеров не найдено.</p>
          <AppPagination :page="data.page" :pages="data.pages" @change="changePage" />
        </template>
        <p v-else class="muted">Загрузка…</p>
      </section>
    </div>
  </div>
</template>
