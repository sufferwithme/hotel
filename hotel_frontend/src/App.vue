<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
</script>

<template>
  <div class="layout">
    <AppHeader />
    <main class="layout-main">
      <!-- Здесь отображается компонент текущей страницы -->
      <RouterView />
    </main>
    <footer class="footer">
      <div class="container muted">Учебный проект «Гостиница»</div>
    </footer>
  </div>
</template>
