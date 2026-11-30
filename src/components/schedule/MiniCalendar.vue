<template>
  <section class="mini-calendar" aria-label="Choose a date">
    <header>
      <AppButton variant="ghost" icon-only aria-label="Previous month" @click="shiftMonth(-1)"
        ><ChevronLeft :size="16"
      /></AppButton>
      <strong>{{ monthLabel }}</strong>
      <AppButton variant="ghost" icon-only aria-label="Next month" @click="shiftMonth(1)"
        ><ChevronRight :size="16"
      /></AppButton>
    </header>
    <div class="mini-calendar__grid" role="grid" :aria-label="monthLabel">
      <span v-for="(label, index) in weekdays" :key="`${label}-${index}`" role="columnheader">
        {{ label }}
      </span>
      <button
        v-for="day in days"
        :key="dateKey(day)"
        role="gridcell"
        :class="{
          'is-outside': day.getMonth() !== shownMonth.getMonth(),
          'is-today': dateKey(day) === dateKey(today),
          'is-selected': dateKey(day) === dateKey(selected),
        }"
        :aria-label="
          day.toLocaleDateString(undefined, {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })
        "
        :aria-pressed="dateKey(day) === dateKey(selected)"
        @click="emit('select', day)"
      >
        {{ day.getDate() }}
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import AppButton from '@/components/ui/AppButton.vue'
import { addDays, dateKey, startOfDay } from '@/composables/useSchedule'

const props = defineProps<{ selected: Date }>()
const emit = defineEmits<{ select: [date: Date] }>()
const shownMonth = ref(new Date(props.selected.getFullYear(), props.selected.getMonth(), 1))
const today = startOfDay(new Date())
const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const monthLabel = computed(() =>
  shownMonth.value.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
)
const days = computed(() => {
  const first = new Date(shownMonth.value.getFullYear(), shownMonth.value.getMonth(), 1)
  const monday = addDays(first, -((first.getDay() + 6) % 7))
  return Array.from({ length: 42 }, (_, index) => addDays(monday, index))
})
watch(
  () => props.selected,
  (value) => {
    shownMonth.value = new Date(value.getFullYear(), value.getMonth(), 1)
  },
)
function shiftMonth(direction: number) {
  shownMonth.value = new Date(
    shownMonth.value.getFullYear(),
    shownMonth.value.getMonth() + direction,
    1,
  )
}
</script>

<style scoped>
.mini-calendar {
  display: grid;
  gap: var(--space-2);
}
.mini-calendar header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  color: var(--color-text);
}
.mini-calendar__grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 2px;
  text-align: center;
}
.mini-calendar__grid > span {
  padding: var(--space-1);
  color: var(--color-text-muted);
  font-size: var(--text-caption);
}
.mini-calendar__grid button {
  display: grid;
  aspect-ratio: 1;
  place-items: center;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--color-text-secondary);
  cursor: pointer;
}
.mini-calendar__grid button:hover {
  background: var(--color-surface-hover);
}
.mini-calendar__grid button.is-outside {
  color: var(--color-text-muted);
  opacity: 0.58;
}
.mini-calendar__grid button.is-today {
  outline: 1px solid var(--color-accent);
}
.mini-calendar__grid button.is-selected {
  background: var(--color-accent);
  color: var(--color-text-inverse);
}
.mini-calendar :focus-visible {
  outline: 3px solid var(--color-accent);
  outline-offset: 1px;
}
</style>
