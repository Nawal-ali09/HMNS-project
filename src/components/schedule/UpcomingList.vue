<template>
  <section class="upcoming-list" aria-labelledby="upcoming-list-heading">
    <h2 id="upcoming-list-heading">Next up</h2>
    <button
      v-for="item in items"
      :key="item.key"
      class="upcoming-list__item"
      @click="emit('open', item)"
    >
      <span class="upcoming-list__kind" :class="`upcoming-list__kind--${item.kind}`">{{
        kindLabel(item)
      }}</span>
      <span class="upcoming-list__copy"
        ><strong>{{ item.title }}</strong
        ><small>{{ formatDate(item.start) }}</small></span
      >
      <span class="upcoming-list__relative">{{ relative(item.start) }}</span>
    </button>
    <p v-if="!items.length" class="upcoming-list__empty">
      Nothing coming up. Add an event to get started.
    </p>
  </section>
</template>

<script setup lang="ts">
import type { ScheduleItem } from '@/composables/useSchedule'

defineProps<{ items: ScheduleItem[] }>()
const emit = defineEmits<{ open: [item: ScheduleItem] }>()
function kindLabel(item: ScheduleItem) {
  return item.kind === 'class' ? 'Class' : item.kind === 'deadline' ? 'Due' : 'Event'
}
function formatDate(date: Date) {
  return date.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}
function relative(date: Date) {
  const minutes = Math.round((date.getTime() - Date.now()) / 60_000)
  if (minutes < 0) return 'now'
  if (minutes < 60) return `in ${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `in ${hours}h`
  return `in ${Math.floor(hours / 24)}d`
}
</script>

<style scoped>
.upcoming-list {
  display: grid;
  gap: var(--space-2);
}
.upcoming-list h2 {
  margin: 0 0 var(--space-1);
  color: var(--color-text);
  font-size: var(--text-h3);
}
.upcoming-list__item {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
}
.upcoming-list__kind {
  grid-row: span 2;
  padding: var(--space-1);
  border-radius: var(--radius-control);
  background: var(--color-info-soft);
  color: var(--color-info);
  font-size: var(--text-caption);
  font-weight: 650;
}
.upcoming-list__kind--event {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
.upcoming-list__kind--deadline {
  background: var(--color-warning-soft);
  color: var(--color-warning);
}
.upcoming-list__copy {
  display: grid;
  min-width: 0;
}
.upcoming-list__copy strong,
.upcoming-list__copy small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.upcoming-list__copy small,
.upcoming-list__relative,
.upcoming-list__empty {
  color: var(--color-text-muted);
  font-size: var(--text-caption);
}
.upcoming-list__relative {
  grid-column: 2;
}
.upcoming-list__empty {
  margin: 0;
}
.upcoming-list__item:focus-visible {
  outline: 3px solid var(--color-accent);
  outline-offset: 2px;
}
</style>
