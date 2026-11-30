<template>
  <div class="month-view">
    <div class="month-view__weekdays" role="row">
      <span v-for="day in weekdays" :key="day" role="columnheader">{{ day }}</span>
    </div>
    <div class="month-view__grid" role="grid" :aria-label="monthLabel">
      <section
        v-for="day in days"
        :key="dateKey(day)"
        class="month-view__cell"
        :class="{
          'is-outside': day.getMonth() !== selectedDate.getMonth(),
          'is-selected': dateKey(day) === dateKey(selectedDate),
        }"
        role="gridcell"
        :aria-label="formatDate(day)"
      >
        <button
          class="month-view__date"
          :aria-label="`Show ${formatDate(day)}`"
          @click="emit('selectDate', day)"
        >
          {{ day.getDate() }}
        </button>
        <span v-for="item in visibleFor(day).slice(0, 3)" :key="item.key">
          <button
            v-if="item.kind === 'deadline'"
            class="month-view__chip month-view__chip--deadline"
            @click="emit('open', item)"
          >
            ⚑ {{ item.title }}
          </button>
          <button
            v-else
            class="month-view__chip"
            :class="`month-view__chip--${item.kind}`"
            @click="emit('open', item)"
          >
            {{ item.kind === 'class' ? 'Class · ' : '' }}{{ item.title }}
          </button>
        </span>
        <button
          v-if="visibleFor(day).length > 3"
          class="month-view__more"
          @click="emit('selectDate', day)"
        >
          +{{ visibleFor(day).length - 3 }} more
        </button>
        <div class="month-view__dots" aria-hidden="true">
          <i
            v-for="item in visibleFor(day).slice(0, 5)"
            :key="item.key"
            :class="`month-view__dot--${item.kind}`"
          />
        </div>
      </section>
    </div>
    <section class="month-view__agenda">
      <h2>{{ formatDate(selectedDate) }}</h2>
      <button
        v-for="item in visibleFor(selectedDate)"
        :key="`agenda-${item.key}`"
        @click="emit('open', item)"
      >
        <span>{{ item.kind === 'deadline' ? 'Due' : time(item) }}</span
        ><strong>{{ item.title }}</strong>
      </button>
      <p v-if="!visibleFor(selectedDate).length">No items for this day.</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { dateKey, type ScheduleItem } from '@/composables/useSchedule'

const props = defineProps<{ days: Date[]; items: ScheduleItem[]; selectedDate: Date }>()
const emit = defineEmits<{ open: [item: ScheduleItem]; selectDate: [date: Date] }>()
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const monthLabel = computed(() =>
  props.selectedDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
)
function visibleFor(day: Date) {
  return props.items
    .filter((item) => dateKey(item.start) === dateKey(day))
    .sort((a, b) => a.start.getTime() - b.start.getTime())
}
function formatDate(day: Date) {
  return day.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
}
function time(item: ScheduleItem) {
  return item.allDay
    ? 'All day'
    : item.start.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}
</script>

<style scoped>
.month-view {
  display: grid;
  gap: var(--space-3);
}
.month-view__weekdays,
.month-view__grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
}
.month-view__weekdays {
  color: var(--color-text-muted);
  font-size: var(--text-small);
  text-align: center;
}
.month-view__weekdays span {
  padding: var(--space-2);
}
.month-view__grid {
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-border);
  gap: 1px;
}
.month-view__cell {
  display: grid;
  min-width: 0;
  min-height: 7rem;
  align-content: start;
  gap: var(--space-1);
  padding: var(--space-2);
  background: var(--color-surface);
}
.month-view__cell.is-outside {
  background: var(--color-surface-muted);
}
.month-view__cell.is-selected {
  box-shadow: inset 0 0 0 2px var(--color-accent);
}
.month-view__date {
  width: 2rem;
  height: 2rem;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--color-text);
  cursor: pointer;
}
.month-view__date:hover {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
.month-view__chip {
  display: block;
  overflow: hidden;
  width: 100%;
  padding: 2px var(--space-1);
  border: 0;
  border-radius: var(--radius-control);
  background: var(--color-accent-soft);
  color: var(--color-accent);
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  font-size: var(--text-caption);
}
.month-view__chip--class {
  border: 1px dashed var(--color-info);
  background: var(--color-info-soft);
  color: var(--color-info);
}
.month-view__chip--deadline {
  background: var(--color-warning-soft);
  color: var(--color-warning);
}
.month-view__more {
  border: 0;
  background: transparent;
  color: var(--color-text-muted);
  text-align: left;
  cursor: pointer;
  font-size: var(--text-caption);
}
.month-view__dots {
  display: none;
  gap: 3px;
}
.month-view__dots i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--color-accent);
}
.month-view__dots .month-view__dot--class {
  background: var(--color-info);
}
.month-view__dots .month-view__dot--deadline {
  background: var(--color-warning);
}
.month-view__agenda {
  display: none;
}
.month-view__agenda h2 {
  margin: 0;
  font-size: var(--text-h3);
}
.month-view__agenda button {
  display: flex;
  gap: var(--space-2);
  padding: var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  color: var(--color-text);
  text-align: left;
}
.month-view__agenda button span {
  color: var(--color-text-muted);
}
.month-view__agenda p {
  color: var(--color-text-muted);
}
.month-view :focus-visible {
  outline: 3px solid var(--color-accent);
  outline-offset: 1px;
}
@media (max-width: 48rem) {
  .month-view__cell {
    min-height: 3.25rem;
    justify-items: center;
    padding: 2px;
  }
  .month-view__chip,
  .month-view__more {
    display: none;
  }
  .month-view__dots {
    display: flex;
  }
  .month-view__weekdays span {
    padding: var(--space-1);
  }
  .month-view__agenda {
    display: grid;
    gap: var(--space-2);
  }
}
</style>
