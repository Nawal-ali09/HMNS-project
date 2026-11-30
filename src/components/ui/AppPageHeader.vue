<template>
  <header class="ui-page-header">
    <div class="ui-page-header__copy">
      <h1>{{ title }}</h1>
      <p v-if="subtitle">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.actions" class="ui-page-header__actions">
      <slot name="actions" />
    </div>
  </header>
</template>

<script setup lang="ts">
defineProps<{ title: string; subtitle?: string }>()
</script>

<style scoped>
.ui-page-header__copy {
  min-width: 0;
}

.ui-page-header__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

@media (max-width: 48rem) {
  .ui-page-header {
    flex-direction: column;
  }

  .ui-page-header__actions {
    width: 100%;
  }
}
</style>
