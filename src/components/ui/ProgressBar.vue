<template>
  <div
    class="ui-progress"
    role="progressbar"
    :aria-label="label"
    :aria-valuenow="normalizedValue"
    :aria-valuemin="0"
    :aria-valuemax="100"
  >
    <div class="ui-progress__value" :style="{ width: `${normalizedValue}%` }" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ value: number; label?: string }>(), { label: 'Progress' })
const normalizedValue = computed(() => Math.max(0, Math.min(100, props.value)))
</script>
