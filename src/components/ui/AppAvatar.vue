<template>
  <img class="ui-avatar" src="/nawaldot.png" :alt="name || 'User profile'" />
</template>

<script setup lang="ts">
defineProps<{ name?: string }>()
</script>

<style scoped>
.ui-avatar {
  display: block;
  width: 2.75rem;
  height: 2.75rem;
  border: 1px solid var(--color-accent-border);
  border-radius: var(--radius-pill);
  background: var(--color-accent-soft);
  object-fit: cover;
}
</style>
