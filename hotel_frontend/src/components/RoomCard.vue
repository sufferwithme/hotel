<script setup lang="ts">
import { RouterLink, type LocationQueryRaw } from 'vue-router'
import RoomImage from './RoomImage.vue'
import type { Room } from '@/types/api'
import { formatPrice } from '@/utils/format'

defineProps<{
  room: Room
  // Параметры поиска (даты, число гостей), которые передаются на страницу номера
  query?: LocationQueryRaw
}>()
</script>

<template>
  <article class="product-card">
    <RouterLink :to="{ name: 'room', params: { id: room.id }, query }" class="product-card-link">
      <RoomImage :src="room.url_image" :alt="`Номер ${room.number}`" :label="room.number" />
      <div class="product-card-body">
        <h3 class="product-card-name">{{ room.category?.name }}</h3>
        <p class="product-card-category muted">
          Номер {{ room.number }}, {{ room.floor }} этаж, до {{ room.category?.capacity }} гостей
        </p>
        <div v-if="room.category" class="product-card-bottom">
          <span class="price">{{ formatPrice(room.category.price_per_night) }}</span>
          <span class="muted">за ночь</span>
        </div>
      </div>
    </RouterLink>
  </article>
</template>
