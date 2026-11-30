<template>
  <section class="assignment-summary" aria-label="Assignment summary">
    <button
      v-for="card in cards"
      :key="card.key"
      type="button"
      :class="{ 'is-active': modelValue === card.key }"
      :aria-pressed="modelValue === card.key"
      @click="emit('update:modelValue', modelValue === card.key ? 'all' : card.key)"
    >
      <span>{{ card.label }}</span>
      <strong>{{ summary[card.count] }}</strong>
    </button>
  </section>
</template>

<script setup lang="ts">
import type { AssignmentSummaryFilter } from '@/composables/useAssignments'

defineProps<{
  modelValue: AssignmentSummaryFilter
  summary: { overdue: number; week: number; pending: number; submitted: number }
}>()
const emit = defineEmits<{ 'update:modelValue': [value: AssignmentSummaryFilter] }>()
const cards = [
  { key: 'overdue', label: 'Overdue', count: 'overdue' },
  { key: 'week', label: 'Due this week', count: 'week' },
  { key: 'pending', label: 'Pending', count: 'pending' },
  { key: 'submitted', label: 'Submitted', count: 'submitted' },
] as const
</script>

<style scoped>
.assignment-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-3);
}
.assignment-summary button {
  display: flex;
  min-width: 0;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  color: var(--color-text-secondary);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    transform var(--duration-fast) ease,
    border-color var(--duration-fast) ease;
}
.assignment-summary button:hover,
.assignment-summary button.is-active {
  border-color: var(--color-accent);
  transform: translateY(-1px);
}
.assignment-summary button strong {
  color: var(--color-text);
  font-size: 1.3rem;
}
@media (max-width: 48rem) {
  .assignment-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (prefers-reduced-motion: reduce) {
  .assignment-summary button {
    transition: none;
  }
  .assignment-summary button:hover,
  .assignment-summary button.is-active {
    transform: none;
  }
}
</style>
