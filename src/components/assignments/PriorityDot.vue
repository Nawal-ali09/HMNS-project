<template>
  <span :class="['assignment-priority', `assignment-priority--${priority}`]">
    <span aria-hidden="true">{{ priority === 'high' ? '▲' : priority === 'low' ? '▽' : '●' }}</span>
    {{ priority }} priority
  </span>
</template>

<script setup lang="ts">
import type { AssignmentPriority } from '@/composables/useAssignments'

withDefaults(defineProps<{ priority?: AssignmentPriority }>(), { priority: 'medium' })
</script>

<style scoped>
.assignment-priority {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--color-text-secondary);
  font-size: var(--text-small);
  text-transform: capitalize;
}
.assignment-priority--high {
  color: var(--color-danger);
}
.assignment-priority--medium {
  color: var(--color-warning);
}
.assignment-priority--low {
  color: var(--color-text-muted);
}
</style>
