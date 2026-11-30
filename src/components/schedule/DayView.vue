<template>
  <div class="day-view">
    <TimeGrid
      :days="[date]"
      :items="items"
      :selected-date="date"
      label="Daily calendar"
      @open="emit('open', $event)"
      @create="(day, hour, start, end) => emit('create', day, hour, start, end)"
      @select-day="emit('selectDate', $event)"
      @move="emit('move', $event)"
      @resize="emit('resize', $event)"
    />
    <aside class="day-view__agenda" aria-labelledby="day-agenda-heading">
      <h2 id="day-agenda-heading">Day agenda</h2>
      <button v-for="item in dayItems" :key="item.key" @click="emit('open', item)">
        <span>{{ timeLabel(item) }}</span>
        <strong>{{ item.title }}</strong>
        <small>{{
          item.kind === 'class'
            ? 'Class'
            : item.kind === 'deadline'
              ? 'Assignment deadline'
              : (item.course?.title ?? 'Personal')
        }}</small>
      </button>
      <AppEmptyState
        v-if="!dayItems.length"
        title="Nothing scheduled today"
        description="Create an event or enjoy a little breathing room."
      >
        <template #action
          ><AppButton @click="emit('create', date, 9)">Add event</AppButton></template
        >
      </AppEmptyState>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import TimeGrid from '@/components/schedule/TimeGrid.vue'
import { dateKey, type ScheduleItem } from '@/composables/useSchedule'

const props = defineProps<{ date: Date; items: ScheduleItem[] }>()
const emit = defineEmits<{
  open: [item: ScheduleItem]
  create: [day: Date, hour: number, start?: number, end?: number]
  selectDate: [date: Date]
  move: [payload: { id: number; occurrenceDate: string; date: Date; minute: number }]
  resize: [payload: { item: ScheduleItem; end: Date }]
}>()
const dayItems = computed(() =>
  props.items
    .filter((item) => dateKey(item.start) === dateKey(props.date))
    .sort((a, b) => a.start.getTime() - b.start.getTime()),
)
function timeLabel(item: ScheduleItem) {
  return item.allDay
    ? 'All day'
    : item.start.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}
</script>

<style scoped>
.day-view {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(14rem, 19rem);
  align-items: start;
  gap: var(--space-4);
}
.day-view__agenda {
  display: grid;
  gap: var(--space-2);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
}
.day-view__agenda h2 {
  margin: 0 0 var(--space-2);
  color: var(--color-text);
  font-size: var(--text-h3);
}
.day-view__agenda > button {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--space-1) var(--space-2);
  padding: var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
}
.day-view__agenda > button span {
  grid-row: span 2;
  color: var(--color-accent);
  font-size: var(--text-caption);
}
.day-view__agenda > button strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.day-view__agenda > button small {
  color: var(--color-text-muted);
}
@media (max-width: 63.99rem) {
  .day-view {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
