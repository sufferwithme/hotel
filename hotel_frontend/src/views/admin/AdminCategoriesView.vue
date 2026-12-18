<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { createCategory, deleteCategory, getCategories, updateCategory } from '@/api/categories'
import type { Category } from '@/types/api'
import { getErrorMessage } from '@/utils/errors'
import { formatPrice } from '@/utils/format'
import { checkOptional, checkRequired } from '@/utils/validators'

const categories = ref<Category[]>([])
const loading = ref(true)
const error = ref('')
const message = ref('')

// Редактируемая категория: null — создаётся новая
const editingId = ref<number | null>(null)
const form = reactive({ name: '', description: '', capacity: 2, price_per_night: 0 })
const submitted = ref(false)
const saving = ref(false)

async function load() {
  try {
    categories.value = await getCategories()
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    loading.value = false
  }
}

onMounted(load)

// Правила проверки повторяют CreateCategoryDto на сервере
const errors = computed(() => {
  const result: Partial<Record<keyof typeof form, string>> = {}
  const name = checkRequired(form.name, 'Название', 50)
  if (name) result.name = name
  const description = checkOptional(form.description, 'Описание', 255)
  if (description) result.description = description
  if (!Number.isInteger(form.capacity) || form.capacity < 1 || form.capacity > 20) {
    result.capacity = 'Вместимость: целое число от 1 до 20'
  }
  const price = form.price_per_night
  if (typeof price !== 'number' || !(price > 0) || Math.round(price * 100) !== price * 100) {
    result.price_per_night = 'Цена: больше 0, не более 2 знаков после запятой'
  }
  return result
})

function resetForm() {
  editingId.value = null
  form.name = ''
  form.description = ''
  form.capacity = 2
  form.price_per_night = 0
  submitted.value = false
}

function startEdit(category: Category) {
  editingId.value = category.id
  form.name = category.name
  form.description = category.description
  form.capacity = category.capacity
  form.price_per_night = category.price_per_night
  submitted.value = false
  message.value = ''
  error.value = ''
}

async function submit() {
  submitted.value = true
  error.value = ''
  message.value = ''
  if (Object.keys(errors.value).length > 0) {
    return
  }
  const data = {
    name: form.name,
    description: form.description,
    capacity: form.capacity,
    price_per_night: form.price_per_night,
  }
  saving.value = true
  try {
    if (editingId.value === null) {
      await createCategory(data)
      message.value = 'Категория добавлена'
    } else {
      await updateCategory(editingId.value, data)
      message.value = 'Категория сохранена'
    }
    resetForm()
    await load()
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    saving.value = false
  }
}

async function remove(category: Category) {
  if (!window.confirm(`Удалить категорию «${category.name}»?`)) {
    return
  }
  error.value = ''
  message.value = ''
  try {
    await deleteCategory(category.id)
    message.value = 'Категория удалена'
    await load()
  } catch (e) {
    // Например, 409: в категории есть номера
    error.value = getErrorMessage(e)
  }
}
</script>

<template>
  <div class="page container">
    <div class="admin-head">
      <h1>Категории номеров</h1>
    </div>
    <p v-if="error" class="alert alert-error">{{ error }}</p>
    <p v-if="message" class="alert alert-success">{{ message }}</p>

    <form class="panel form admin-form" novalidate @submit.prevent="submit">
      <h2>{{ editingId === null ? 'Новая категория' : 'Редактирование категории' }}</h2>
      <div class="form-row">
        <label class="field">
          Название
          <input
            v-model.trim="form.name"
            class="input"
            :class="{ invalid: submitted && errors.name }"
          />
          <span v-if="submitted && errors.name" class="field-error">{{ errors.name }}</span>
        </label>
        <label class="field">
          Описание
          <input
            v-model.trim="form.description"
            class="input"
            :class="{ invalid: submitted && errors.description }"
          />
          <span v-if="submitted && errors.description" class="field-error">
            {{ errors.description }}
          </span>
        </label>
      </div>
      <div class="form-row">
        <label class="field">
          Вместимость, гостей
          <input
            v-model.number="form.capacity"
            type="number"
            class="input"
            :class="{ invalid: submitted && errors.capacity }"
          />
          <span v-if="submitted && errors.capacity" class="field-error">
            {{ errors.capacity }}
          </span>
        </label>
        <label class="field">
          Цена за ночь, ₽
          <input
            v-model.number="form.price_per_night"
            type="number"
            step="0.01"
            class="input"
            :class="{ invalid: submitted && errors.price_per_night }"
          />
          <span v-if="submitted && errors.price_per_night" class="field-error">
            {{ errors.price_per_night }}
          </span>
        </label>
      </div>
      <div class="form-actions">
        <button class="btn btn-primary" type="submit" :disabled="saving">
          {{ editingId === null ? 'Добавить' : 'Сохранить' }}
        </button>
        <button v-if="editingId !== null" class="btn" type="button" @click="resetForm">
          Отмена
        </button>
      </div>
    </form>

    <p v-if="loading" class="muted">Загрузка…</p>
    <div v-else-if="categories.length" class="panel table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Название</th>
            <th>Описание</th>
            <th>Вместимость</th>
            <th>Цена за ночь</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="category in categories" :key="category.id">
            <td>{{ category.name }}</td>
            <td>{{ category.description }}</td>
            <td>{{ category.capacity }}</td>
            <td>{{ formatPrice(category.price_per_night) }}</td>
            <td class="table-actions">
              <button class="btn btn-sm" type="button" @click="startEdit(category)">
                Изменить
              </button>
              <button class="btn btn-sm btn-danger" type="button" @click="remove(category)">
                Удалить
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="empty">Категорий пока нет.</p>
  </div>
</template>
