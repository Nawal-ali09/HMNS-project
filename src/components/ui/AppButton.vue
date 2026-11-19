<template>
  <button
    :type="type"
    :class="['ui-button', `ui-button--${variant}`, { 'ui-button--icon': iconOnly }]"
    :disabled="disabled || loading"
    :aria-label="iconOnly ? ariaLabel : undefined"
    :aria-busy="loading || undefined"
  >
    <LoaderCircle v-if="loading" :size="18" class="ui-spinner" aria-hidden="true" />
    <slot v-else />
  </button>
</template>

<script setup lang="ts">
import { LoaderCircle } from '@lucide/vue'

withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
    loading?: boolean
    iconOnly?: boolean
    ariaLabel?: string
  }>(),
  { variant: 'primary', type: 'button', disabled: false, loading: false, iconOnly: false },
)
</script>

<style scoped>
.ui-spinner {
  animation: ui-spin 0.8s linear infinite;
}

@keyframes ui-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
