<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import AppPagination from '@/components/AppPagination.vue'
import { getCategories } from '@/api/categories'
import { deleteRoom, getRooms } from '@/api/rooms'
import { useRequest } from '@/composables/useRequest'
import type { Category, Room } from '@/types/api'
import { getErrorMessage } from '@/utils/errors'
import { formatPrice } from '@/utils/format'

const PAGE_SIZE = 10

const categories = ref<Category[]>([])
const search = ref('')
const categoryId = ref('')
const page = ref(1)
const message = ref('')
const actionError = ref('')

const { data, loading, error, run } = useRequest(getRooms)

// Администратор видит все номера, в том числе снятые с продажи
function load() {
  run({
    search: search.value.trim() || undefined,
    categoryId: categoryId.value ? Number(categoryId.value) : undefined,
    includeInactive: true,
    page: page.value,
    limit: PAGE_SIZE,
  })
}

onMounted(async () => {
  load()
  try {
    categories.value = await getCategories()
  } catch {
    // Без списка категорий фильтр просто будет пустым
  }
})

// Смена фильтра возвращает на первую страницу
watch([search, categoryId], () => {
  page.value = 1
})
watch([categoryId, page], load)

function applySearch() {
  page.value = 1
  load()
}

async function remove(room: Room) {
  if (!window.confirm(`Удалить номер ${room.number}?`)) {
    return
  }
  message.value = ''
  actionError.value = ''
  try {
    await deleteRoom(room.id)
    message.value = `Номер ${room.number} удалён`
    load()
  } catch (e) {
    // Например, 409: у номера есть брони
    actionError.value = getErrorMessage(e)
  }
}
</script>

<template>
  <div class="page container">
    <div class="admin-head">
      <h1>Управление номерами</h1>
      <RouterLink to="/admin/rooms/new" class="btn btn-primary">Добавить номер</RouterLink>
    </div>

    <form class="panel inline-filters" @submit.prevent="applySearch">
      <input v-model="search" type="search" class="input" placeholder="Номер или описание" />
      <select v-model="categoryId" class="input">
        <option value="">Все категории</option>
        <option v-for="category in categories" :key="category.id" :value="String(category.id)">
          {{ category.name }}
        </option>
      </select>
      <button class="btn" type="submit">Найти</button>
    </form>

    <p v-if="error" class="alert alert-error">{{ error }}</p>
    <p v-if="actionError" class="alert alert-error">{{ actionError }}</p>
    <p v-if="message" class="alert alert-success">{{ message }}</p>

    <template v-if="data">
      <div v-if="data.items.length" class="panel table-wrap" :class="{ loading }">
        <table class="table">
          <thead>
            <tr>
              <th>Номер</th>
              <th>Этаж</th>
              <th>Категория</th>
              <th>Цена за ночь</th>
              <th>Продажа</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="room in data.items" :key="room.id">
              <td>{{ room.number }}</td>
              <td>{{ room.floor }}</td>
              <td>{{ room.category?.name }}</td>
              <td>{{ room.category ? formatPrice(room.category.price_per_night) : '' }}</td>
              <td>{{ room.is_active ? 'открыта' : 'закрыта' }}</td>
              <td class="table-actions">
                <RouterLink
                  :to="{ name: 'admin-room-edit', params: { id: room.id } }"
                  class="btn btn-sm"
                >
                  Изменить
                </RouterLink>
                <button class="btn btn-sm btn-danger" type="button" @click="remove(room)">
                  Удалить
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="empty">Номеров не найдено.</p>
      <AppPagination :page="data.page" :pages="data.pages" @change="(n) => (page = n)" />
    </template>
    <p v-else-if="loading" class="muted">Загрузка…</p>
  </div>
</template>
