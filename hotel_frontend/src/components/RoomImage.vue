<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{
  src: string | null
  alt: string
  // Номер комнаты, который показывается вместо фото
  label?: string
}>()

// Изображение не загрузилось (файла нет на сервере)
const failed = ref(false)

// Новый адрес — новая попытка загрузки
watch(
  () => props.src,
  () => {
    failed.value = false
  },
)
</script>

<template>
  <div class="product-image">
    <img v-if="src && !failed" :src="src" :alt="alt" loading="lazy" @error="failed = true" />
    <span v-else class="product-image-placeholder">
      <span v-if="label" class="plate">{{ label }}</span>
      <template v-else>Нет фото</template>
    </span>
  </div>
</template>
