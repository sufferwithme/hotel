<script setup lang="ts">
import type { BookingStatus } from '@/types/api'
import { statusClass } from '@/utils/status'

defineProps<{
  status: BookingStatus
}>()
</script>

<template>
  <span class="status" :class="statusClass(status)">{{ status }}</span>
</template>
