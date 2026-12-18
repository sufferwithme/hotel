<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  // Текущая страница и общее количество страниц
  page: number
  pages: number
}>()

// change — выбрана другая страница; передаётся её номер
const emit = defineEmits<{
  change: [page: number]
}>()

// Номера страниц: текущая и по две соседние с каждой стороны
const numbers = computed(() => {
  const from = Math.max(1, props.page - 2)
  const to = Math.min(props.pages, props.page + 2)
  return Array.from({ length: to - from + 1 }, (_, i) => from + i)
})
</script>

<template>
  <!-- Если страница одна, ничего не выводится -->
  <nav v-if="pages > 1" class="pagination">
    <button
      type="button"
      class="btn btn-sm"
      :disabled="page <= 1"
      @click="emit('change', page - 1)"
    >
      Назад
    </button>
    <button
      v-for="n in numbers"
      :key="n"
      type="button"
      class="btn btn-sm"
      :class="{ 'btn-primary': n === page }"
      @click="emit('change', n)"
    >
      {{ n }}
    </button>
    <button
      type="button"
      class="btn btn-sm"
      :disabled="page >= pages"
      @click="emit('change', page + 1)"
    >
      Вперёд
    </button>
  </nav>
</template>
