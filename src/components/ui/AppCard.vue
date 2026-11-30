<template>
  <component :is="as" :class="['ui-card', { 'ui-card--interactive': interactive }]">
    <slot />
  </component>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ as?: string; interactive?: boolean }>(), {
  as: 'section',
  interactive: false,
})
</script>

<style scoped>
.ui-card--interactive {
  transition:
    border-color var(--duration-fast) ease,
    box-shadow var(--duration-fast) ease,
    transform var(--duration-fast) ease;
}

.ui-card--interactive:hover {
  transform: translateY(-1px);
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-popover);
}
</style>
