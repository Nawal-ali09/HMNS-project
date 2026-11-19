<template>
  <span :class="['ui-badge', `ui-badge--${tone}`]">
    <slot>{{ label }}</slot>
  </span>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string
    tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info'
  }>(),
  { label: '', tone: 'neutral' },
)
</script>
