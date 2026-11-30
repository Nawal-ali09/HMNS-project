<template>
  <section class="schedule-filters" aria-label="Schedule filters">
    <strong>Show</strong>
    <label v-for="filter in defaults" :key="filter.key">
      <input
        type="checkbox"
        :checked="enabled.includes(filter.key)"
        @change="emit('toggle', filter.key)"
      />
      <span>{{ filter.label }}</span>
    </label>
    <hr />
    <label v-for="course in courses" :key="course.id">
      <input
        type="checkbox"
        :checked="enabled.includes(`course:${course.id}`)"
        @change="emit('toggle', `course:${course.id}`)"
      />
      <span
        class="schedule-filters__dot"
        :class="`course-color--${course.color ?? 'accent'}`"
        aria-hidden="true"
      />
      <span>{{ course.title }}</span>
    </label>
  </section>
</template>

<script setup lang="ts">
import type { ScheduleFilter } from '@/composables/useSchedule'
import type { Course } from '@/services/localData'

defineProps<{ enabled: ScheduleFilter[]; courses: Course[] }>()
const emit = defineEmits<{ toggle: [filter: ScheduleFilter] }>()
const defaults: { key: ScheduleFilter; label: string }[] = [
  { key: 'classes', label: 'Classes' },
  { key: 'events', label: 'Events' },
  { key: 'personal', label: 'Personal' },
  { key: 'deadlines', label: 'Assignment deadlines' },
]
</script>

<style scoped>
.schedule-filters {
  display: grid;
  gap: var(--space-2);
  color: var(--color-text-secondary);
}
.schedule-filters strong {
  color: var(--color-text);
}
.schedule-filters label {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: var(--space-2);
  cursor: pointer;
}
.schedule-filters input {
  accent-color: var(--color-accent);
}
.schedule-filters label > span:last-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.schedule-filters__dot {
  width: 0.65rem;
  height: 0.65rem;
  flex: 0 0 auto;
  border-radius: var(--radius-pill);
  background: var(--color-accent);
}
.course-color--info {
  background: var(--color-info);
}
.course-color--success {
  background: var(--color-success);
}
.course-color--warning,
.course-color--warm {
  background: var(--color-warning);
}
.course-color--danger {
  background: var(--color-danger);
}
.course-color--neutral {
  background: var(--color-text-muted);
}
.schedule-filters hr {
  width: 100%;
  margin: var(--space-1) 0;
  border: 0;
  border-top: 1px solid var(--color-border);
}
</style>
