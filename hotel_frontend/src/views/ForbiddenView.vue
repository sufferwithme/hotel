<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="page container empty">
    <h1>Доступ запрещён</h1>
    <p>У вашей роли нет доступа к этой странице.</p>
    <RouterLink to="/" class="btn btn-primary">На главную</RouterLink>
  </div>
</template>
