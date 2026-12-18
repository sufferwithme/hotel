<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import type { Category } from '@/types/api'
import type { RoomFilters } from '@/types/filters'
import { nextDay, todayString } from '@/utils/dates'

const props = defineProps<{
  // Текущие значения фильтров (из адресной строки)
  filters: RoomFilters
  categories: Category[]
}>()

// change — нажата кнопка «Найти»; передаётся новый набор фильтров
const emit = defineEmits<{
  change: [filters: RoomFilters]
  reset: []
}>()

const SORT_OPTIONS = [
  { value: '', label: 'По номеру' },
  { value: 'price_asc', label: 'Сначала дешёвые' },
  { value: 'price_desc', label: 'Сначала дорогие' },
]

// Значения полей хранятся отдельно: адрес меняется только по кнопке «Найти»
const form = reactive<RoomFilters>({ ...props.filters })
const error = ref('')

// Адрес изменился снаружи (кнопка «Назад», ссылка) — поля показывают новые значения
watch(
  () => props.filters,
  (value) => {
    Object.assign(form, value)
    error.value = ''
  },
)

// Проверка полей перед отправкой; возвращает текст ошибки или пустую строку
function validate(): string {
  if ((form.checkIn && !form.checkOut) || (!form.checkIn && form.checkOut)) {
    return 'Укажите обе даты: заезд и выезд'
  }
  if (form.checkIn && form.checkIn < todayString()) {
    return 'Дата заезда не может быть в прошлом'
  }
  if (form.checkIn && form.checkOut <= form.checkIn) {
    return 'Дата выезда должна быть позже даты заезда'
  }
  if (form.minPrice && form.maxPrice && Number(form.minPrice) > Number(form.maxPrice)) {
    return 'Минимальная цена больше максимальной'
  }
  if (form.guests && (!Number.isInteger(Number(form.guests)) || Number(form.guests) < 1)) {
    return 'Количество гостей: целое число не меньше 1'
  }
  return ''
}

function submit() {
  error.value = validate()
  if (!error.value) {
    emit('change', { ...form, search: form.search.trim() })
  }
}
</script>

<template>
  <aside class="filters panel">
    <form class="form" novalidate @submit.prevent="submit">
      <p v-if="error" class="alert alert-error">{{ error }}</p>

      <label class="field">
        Заезд
        <input v-model="form.checkIn" type="date" class="input" :min="todayString()" />
      </label>
      <label class="field">
        Выезд
        <input
          v-model="form.checkOut"
          type="date"
          class="input"
          :min="form.checkIn ? nextDay(form.checkIn) : todayString()"
        />
      </label>
      <label class="field">
        Гостей
        <input v-model="form.guests" type="number" min="1" class="input" placeholder="Любое" />
      </label>
      <label class="field">
        Категория
        <select v-model="form.categoryId" class="input">
          <option value="">Все категории</option>
          <option v-for="category in categories" :key="category.id" :value="String(category.id)">
            {{ category.name }}
          </option>
        </select>
      </label>
      <label class="field">
        Номер или описание
        <input v-model="form.search" type="search" class="input" placeholder="Например, 101" />
      </label>
      <div class="field">
        Цена за ночь, ₽
        <div class="price-range">
          <input v-model="form.minPrice" type="number" min="0" class="input" placeholder="от" />
          <input v-model="form.maxPrice" type="number" min="0" class="input" placeholder="до" />
        </div>
      </div>
      <label class="field">
        Сортировка
        <select v-model="form.sort" class="input">
          <option v-for="option in SORT_OPTIONS" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </label>

      <div class="form-actions">
        <button type="submit" class="btn btn-primary">Найти</button>
        <button type="button" class="btn" @click="emit('reset')">Сбросить</button>
      </div>
    </form>
  </aside>
</template>
