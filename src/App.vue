<!-- src/App.vue -->
<template>
  <div class="app-wrapper">
    <RouterView v-slot="{ Component, route }">
      <Transition name="page" mode="out-in" :duration="180">
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
  </div>
</template>

<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<style>
body {
  margin: 0;
}

.page-enter-active .app-content,
.page-leave-active .app-content {
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.page-enter-from .app-content,
.page-leave-to .app-content {
  opacity: 0;
  transform: translateY(0.5rem);
}

@media (prefers-reduced-motion: reduce) {
  .page-enter-active .app-content,
  .page-leave-active .app-content {
    transition: none;
  }
}
</style>
