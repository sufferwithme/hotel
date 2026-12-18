<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import RoomImage from '@/components/RoomImage.vue'
import { getCategories } from '@/api/categories'
import { createRoom, getRoom, updateRoom } from '@/api/rooms'
import { uploadImage } from '@/api/upload'
import type { Category, RoomData } from '@/types/api'
import { getErrorMessage } from '@/utils/errors'
import { checkOptional, checkRequired } from '@/utils/validators'

const props = defineProps<{
  // Номер редактируемого номера; null — создание нового
  id: number | null
}>()

const router = useRouter()

// Ограничения на файл повторяют проверку на сервере
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_SIZE = 2 * 1024 * 1024

const categories = ref<Category[]>([])
const form = reactive({
  number: '',
  floor: 1,
  category_id: '',
  description: '',
  url_image: '',
  is_active: true,
})

const loading = ref(false)
const saving = ref(false)
const uploading = ref(false)
const submitted = ref(false)
const serverError = ref('')
const fileError = ref('')

onMounted(async () => {
  loading.value = true
  try {
    categories.value = await getCategories()
    if (props.id !== null) {
      const room = await getRoom(props.id)
      form.number = room.number
      form.floor = room.floor
      form.category_id = String(room.category_id)
      form.description = room.description ?? ''
      form.url_image = room.url_image ?? ''
      form.is_active = room.is_active
    }
  } catch (e) {
    serverError.value = getErrorMessage(e)
  } finally {
    loading.value = false
  }
})

// Правила проверки повторяют CreateRoomDto на сервере
const errors = computed(() => {
  const result: Partial<Record<'number' | 'floor' | 'category_id' | 'description', string>> = {}
  const number = checkRequired(form.number, 'Номер', 10)
  if (number) result.number = number
  if (!Number.isInteger(form.floor) || form.floor < 1 || form.floor > 50) {
    result.floor = 'Этаж: целое число от 1 до 50'
  }
  if (!form.category_id) {
    result.category_id = 'Выберите категорию'
  }
  const description = checkOptional(form.description, 'Описание', 255)
  if (description) result.description = description
  return result
})

// Загрузка файла сразу после выбора: сервер возвращает адрес, он попадает в форму
async function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  fileError.value = ''
  if (!file) {
    return
  }
  // Проверка типа и размера до отправки на сервер
  if (!ALLOWED_TYPES.includes(file.type)) {
    fileError.value = 'Допустимые форматы: JPG, PNG, WEBP'
    input.value = ''
    return
  }
  if (file.size > MAX_SIZE) {
    fileError.value = 'Размер файла не должен превышать 2 МБ'
    input.value = ''
    return
  }
  uploading.value = true
  try {
    form.url_image = await uploadImage(file)
  } catch (e) {
    fileError.value = getErrorMessage(e)
  } finally {
    uploading.value = false
  }
}

async function submit() {
  submitted.value = true
  serverError.value = ''
  if (Object.keys(errors.value).length > 0) {
    return
  }
  const data: RoomData = {
    number: form.number,
    floor: form.floor,
    category_id: Number(form.category_id),
    is_active: form.is_active,
  }
  if (form.description) data.description = form.description
  if (form.url_image) data.url_image = form.url_image

  saving.value = true
  try {
    if (props.id === null) {
      await createRoom(data)
    } else {
      await updateRoom(props.id, data)
    }
    router.push({ name: 'admin-rooms' })
  } catch (e) {
    serverError.value = getErrorMessage(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="page container">
    <p class="breadcrumbs"><RouterLink to="/admin/rooms">← Управление номерами</RouterLink></p>
    <h1>{{ id === null ? 'Новый номер' : 'Редактирование номера' }}</h1>
    <p v-if="loading" class="muted">Загрузка…</p>

    <form v-else class="panel form product-form" novalidate @submit.prevent="submit">
      <p v-if="serverError" class="alert alert-error">{{ serverError }}</p>

      <div class="form-row">
        <label class="field">
          Номер
          <input
            v-model.trim="form.number"
            class="input"
            :class="{ invalid: submitted && errors.number }"
          />
          <span v-if="submitted && errors.number" class="field-error">{{ errors.number }}</span>
        </label>
        <label class="field">
          Этаж
          <input
            v-model.number="form.floor"
            type="number"
            class="input"
            :class="{ invalid: submitted && errors.floor }"
          />
          <span v-if="submitted && errors.floor" class="field-error">{{ errors.floor }}</span>
        </label>
      </div>

      <label class="field">
        Категория
        <select
          v-model="form.category_id"
          class="input"
          :class="{ invalid: submitted && errors.category_id }"
        >
          <option value="">Выберите категорию</option>
          <option v-for="category in categories" :key="category.id" :value="String(category.id)">
            {{ category.name }}
          </option>
        </select>
        <span v-if="submitted && errors.category_id" class="field-error">
          {{ errors.category_id }}
        </span>
      </label>

      <label class="field">
        Описание
        <textarea
          v-model.trim="form.description"
          class="input"
          rows="3"
          :class="{ invalid: submitted && errors.description }"
        />
        <span v-if="submitted && errors.description" class="field-error">
          {{ errors.description }}
        </span>
      </label>

      <div class="field">
        Фотография (JPG, PNG или WEBP, до 2 МБ)
        <div class="product-form-image">
          <RoomImage
            :src="form.url_image || null"
            :alt="`Номер ${form.number}`"
            :label="form.number || undefined"
          />
        </div>
        <input
          type="file"
          class="file-input"
          accept="image/jpeg,image/png,image/webp"
          :disabled="uploading"
          @change="onFileChange"
        />
        <span v-if="uploading" class="muted">Загрузка файла…</span>
        <span v-if="fileError" class="field-error">{{ fileError }}</span>
      </div>

      <label class="field checkbox">
        <input v-model="form.is_active" type="checkbox" />
        Номер доступен для бронирования
      </label>

      <div class="form-actions">
        <button class="btn btn-primary" type="submit" :disabled="saving || uploading">
          {{ saving ? 'Сохранение…' : 'Сохранить' }}
        </button>
        <RouterLink to="/admin/rooms" class="btn">Отмена</RouterLink>
      </div>
    </form>
  </div>
</template>
