<template>
  <span :class="['assignment-due-chip', `assignment-due-chip--${group}`]">
    <span aria-hidden="true">{{ icon }}</span>
    <strong>{{ label }}</strong>
    <small v-if="group !== 'no-date'">{{ relative }}</small>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  assignmentDueLabel,
  assignmentDueText,
  assignmentUrgencyGroup,
} from '@/composables/useAssignments'
import type { Assignment } from '@/services/localData'

const props = defineProps<{ assignment: Assignment }>()
const group = computed(() => assignmentUrgencyGroup(props.assignment))
const label = computed(() => assignmentDueLabel(props.assignment))
const relative = computed(() =>
  group.value === 'done' ? 'Completed' : assignmentDueText(props.assignment),
)
const icon = computed(() => {
  if (group.value === 'overdue') return '⚠'
  if (group.value === 'today') return '●'
  if (group.value === 'tomorrow') return '◷'
  if (group.value === 'no-date') return '—'
  return '○'
})
</script>

<style scoped>
.assignment-due-chip {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-pill);
  background: var(--color-surface-hover);
  color: var(--color-text-secondary);
  font-size: var(--text-small);
  line-height: 1.3;
}
.assignment-due-chip small {
  font-size: inherit;
  opacity: 0.86;
}
.assignment-due-chip--overdue {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}
.assignment-due-chip--today,
.assignment-due-chip--tomorrow {
  background: var(--color-warning-soft);
  color: var(--color-warning);
}
.assignment-due-chip--done,
.assignment-due-chip--no-date {
  background: var(--color-surface-hover);
  color: var(--color-text-muted);
}
</style>
