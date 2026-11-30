<template>
  <label class="ui-search">
    <Search :size="18" aria-hidden="true" />
    <input
      v-model="model"
      type="search"
      inputmode="search"
      enterkeyhint="search"
      class="ui-search__input"
      :placeholder="placeholder"
      :aria-label="label"
    />
  </label>
</template>

<script setup lang="ts">
import { Search } from '@lucide/vue'

withDefaults(
  defineProps<{ placeholder?: string; label?: string }>(),
  { placeholder: 'Search', label: 'Search' },
)

const model = defineModel<string>({ default: '' })
</script>

<style scoped>
.ui-search {
  display: flex;
  min-width: 0;
  min-height: 2.75rem;
  align-items: center;
  gap: var(--space-2);
  padding: 0 var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  color: var(--color-text-muted);
}

.ui-search:focus-within {
  border-color: var(--color-accent);
  box-shadow: var(--focus-ring);
}

.ui-search__input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--color-text);
  font-size: var(--text-small);
}

.ui-search__input:focus-visible {
  box-shadow: none;
}
</style>
