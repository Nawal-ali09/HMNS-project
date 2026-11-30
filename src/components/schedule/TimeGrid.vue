<template>
  <div
    class="time-grid"
    :class="{ 'time-grid--three': days.length <= 3 }"
    :style="{ '--day-count': days.length }"
    role="grid"
    :aria-label="label"
  >
    <div class="time-grid__header" role="row">
      <span class="time-grid__corner" role="columnheader">Time</span>
      <button
        v-for="day in days"
        :key="dateKey(day)"
        role="columnheader"
        :aria-label="formatDay(day)"
        :aria-pressed="dateKey(day) === dateKey(selectedDate)"
        @click="emit('selectDay', day)"
      >
        <small>{{ day.toLocaleDateString(undefined, { weekday: 'short' }) }}</small
        ><strong>{{ day.getDate() }}</strong>
      </button>
    </div>
    <div class="time-grid__all-day" role="row">
      <span>All day</span>
      <div
        v-for="day in days"
        :key="`all-${dateKey(day)}`"
        role="gridcell"
        :aria-label="`All day ${formatDay(day)}`"
      >
        <EventBlock
          v-for="item in itemsFor(day).filter((entry) => entry.allDay)"
          :key="item.key"
          :item="item"
          :min-hour="minHour"
          :max-hour="maxHour"
          all-day
          @open="emit('open', item)"
        />
      </div>
    </div>
    <div class="time-grid__body" :style="{ '--hour-count': maxHour - minHour }">
      <div class="time-grid__times" aria-hidden="true">
        <span v-for="hour in hours" :key="hour">{{ hourLabel(hour) }}</span>
      </div>
      <div v-for="day in days" :key="dateKey(day)" class="time-grid__day" role="row">
        <div
          class="time-grid__lane"
          :data-day-key="dateKey(day)"
          role="gridcell"
          :aria-label="formatDay(day)"
        >
          <button
            v-for="hour in hours"
            :key="hour"
            class="time-grid__slot"
            :style="{ top: `${((hour - minHour) / (maxHour - minHour)) * 100}%` }"
            :aria-label="`Add event ${hourLabel(hour)} ${formatDay(day)}`"
            @pointerdown="startSlotSelection($event, day)"
            @click="handleSlotClick($event, day, hour)"
            @dragover.prevent
            @drop.prevent="dropOnSlot($event, day, hour)"
          />
          <EventBlock
            v-for="item in itemsFor(day).filter((entry) => !entry.allDay)"
            :key="item.key"
            :item="item"
            :min-hour="minHour"
            :max-hour="maxHour"
            @open="emit('open', item)"
            @resize-event="emit('resize', $event)"
          />
          <div
            v-if="dateKey(day) === dateKey(now)"
            class="time-grid__now"
            :style="{ top: `${nowPosition}%` }"
            aria-label="Current time"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import EventBlock from '@/components/schedule/EventBlock.vue'
import { dateKey, type ScheduleItem } from '@/composables/useSchedule'

const props = defineProps<{
  days: Date[]
  items: ScheduleItem[]
  selectedDate: Date
  label?: string
  minHour?: number
  maxHour?: number
}>()
const emit = defineEmits<{
  open: [item: ScheduleItem]
  create: [day: Date, hour: number, start?: number, end?: number]
  selectDay: [day: Date]
  move: [payload: { id: number; occurrenceDate: string; date: Date; minute: number }]
  resize: [payload: { item: ScheduleItem; end: Date }]
}>()
const minHour = computed(() => props.minHour ?? 7)
const maxHour = computed(() => props.maxHour ?? 22)
const hours = computed(() =>
  Array.from({ length: maxHour.value - minHour.value }, (_, index) => minHour.value + index),
)
const now = ref(new Date())
const nowPosition = computed(() => {
  const minute = now.value.getHours() * 60 + now.value.getMinutes() - minHour.value * 60
  return Math.max(0, Math.min(100, (minute / ((maxHour.value - minHour.value) * 60)) * 100))
})
function itemsFor(day: Date) {
  return props.items.filter((item) => dateKey(item.start) === dateKey(day))
}
function formatDay(day: Date) {
  return day.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
}
function hourLabel(hour: number) {
  const date = new Date()
  date.setHours(hour, 0, 0, 0)
  return date.toLocaleTimeString(undefined, { hour: 'numeric' })
}
function dropOnSlot(event: DragEvent, day: Date, hour: number) {
  const raw = event.dataTransfer?.getData('text/plain')
  if (!raw) return
  try {
    const payload = JSON.parse(raw) as { id: number; occurrenceDate: string }
    const lane =
      event.currentTarget instanceof HTMLElement
        ? event.currentTarget.closest<HTMLElement>('[data-day-key]')
        : null
    const bounds = lane?.getBoundingClientRect()
    const ratio = bounds
      ? Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height))
      : 0
    const minute =
      Math.round((minHour.value * 60 + ratio * (maxHour.value - minHour.value) * 60) / 15) * 15
    if (Number.isSafeInteger(payload.id))
      emit('move', { ...payload, date: day, minute: Math.max(hour * 60, minute) })
  } catch {
    return
  }
}
let scrollContainer: HTMLElement | null = null
let slotSelection: { day: Date; lane: HTMLElement; startY: number } | null = null
let suppressSlotClick = false
function startSlotSelection(event: PointerEvent, day: Date) {
  if (!(event.currentTarget instanceof HTMLElement)) return
  const lane = event.currentTarget.closest<HTMLElement>('[data-day-key]')
  if (lane) slotSelection = { day, lane, startY: event.clientY }
}
function finishSlotSelection(event: PointerEvent) {
  if (!slotSelection) return
  const selection = slotSelection
  slotSelection = null
  if (Math.abs(event.clientY - selection.startY) < 8) return
  const bounds = selection.lane.getBoundingClientRect()
  const range = (maxHour.value - minHour.value) * 60
  const minuteAt = (y: number) =>
    Math.round(
      (minHour.value * 60 + Math.max(0, Math.min(1, (y - bounds.top) / bounds.height)) * range) /
        15,
    ) * 15
  const start = minuteAt(Math.min(selection.startY, event.clientY))
  const end = Math.max(start + 15, minuteAt(Math.max(selection.startY, event.clientY)))
  emit('create', selection.day, Math.floor(start / 60), start, Math.min(end, 23 * 60 + 45))
  suppressSlotClick = true
  window.setTimeout(() => {
    suppressSlotClick = false
  }, 0)
}
function handleSlotClick(event: MouseEvent, day: Date, hour: number) {
  if (suppressSlotClick) {
    event.preventDefault()
    return
  }
  emit('create', day, hour)
}
onMounted(() => {
  document.addEventListener('pointerup', finishSlotSelection)
  nowTimer = window.setInterval(() => {
    now.value = new Date()
  }, 60_000)
  if (dateKey(props.selectedDate) !== dateKey(new Date())) return
  scrollContainer = document.querySelector('.time-grid__body')
  if (scrollContainer) {
    const nowMinutes = new Date().getHours() * 60 + new Date().getMinutes() - minHour.value * 60
    scrollContainer.scrollTop = Math.max(0, (nowMinutes / 60) * 64 - 120)
  }
})
onUnmounted(() => {
  document.removeEventListener('pointerup', finishSlotSelection)
  window.clearInterval(nowTimer)
  scrollContainer = null
})
let nowTimer: number | undefined
watch(
  () => dateKey(props.selectedDate),
  (selectedDate) => {
    if (selectedDate !== dateKey(now.value)) return
    scrollContainer = document.querySelector('.time-grid__body')
    if (scrollContainer) {
      const nowMinutes = now.value.getHours() * 60 + now.value.getMinutes() - minHour.value * 60
      scrollContainer.scrollTop = Math.max(0, (nowMinutes / 60) * 64 - 120)
    }
  },
)
</script>

<style scoped>
.time-grid {
  --hour-height: 4rem;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
}
.time-grid__header,
.time-grid__all-day,
.time-grid__body {
  display: grid;
  grid-template-columns: 3.5rem repeat(var(--day-count, 7), minmax(0, 1fr));
}
.time-grid__header {
  position: sticky;
  z-index: 8;
  top: 0;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}
.time-grid__header button {
  display: grid;
  justify-items: center;
  gap: var(--space-1);
  padding: var(--space-2);
  border: 0;
  border-right: 1px solid var(--color-border);
  background: transparent;
  color: var(--color-text);
  cursor: pointer;
}
.time-grid__header button[aria-pressed='true'] strong {
  display: grid;
  width: 2rem;
  height: 2rem;
  place-items: center;
  border-radius: var(--radius-pill);
  background: var(--color-accent);
  color: var(--color-text-inverse);
}
.time-grid__header small,
.time-grid__corner {
  color: var(--color-text-muted);
  font-size: var(--text-caption);
}
.time-grid__corner {
  display: grid;
  place-items: center;
  position: sticky;
  left: 0;
  z-index: 9;
  background: var(--color-surface);
}
.time-grid__all-day {
  min-height: 3rem;
  border-bottom: 1px solid var(--color-border);
}
.time-grid__all-day > span {
  position: sticky;
  left: 0;
  z-index: 9;
  padding: var(--space-2);
  background: var(--color-surface);
  color: var(--color-text-muted);
  font-size: var(--text-caption);
}
.time-grid__all-day > div {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  padding: var(--space-1);
  border-left: 1px solid var(--color-border);
}
.time-grid__body {
  grid-template-rows: 1fr;
  max-height: min(68vh, 58rem);
  overflow: auto;
}
.time-grid__times {
  position: sticky;
  left: 0;
  z-index: 5;
  display: grid;
  grid-template-rows: repeat(var(--hour-count), var(--hour-height));
  background: var(--color-surface);
  color: var(--color-text-muted);
  font-size: var(--text-caption);
  text-align: right;
}
.time-grid__times span {
  padding: 0 var(--space-1);
  transform: translateY(-0.5em);
}
.time-grid__day {
  min-width: 0;
}
.time-grid__lane {
  position: relative;
  height: calc(var(--hour-count) * var(--hour-height));
  border-left: 1px solid var(--color-border);
  background-image: repeating-linear-gradient(
    to bottom,
    transparent 0,
    transparent calc(var(--hour-height) - 1px),
    var(--color-border) calc(var(--hour-height) - 1px),
    var(--color-border) var(--hour-height)
  );
}
.time-grid__slot {
  position: absolute;
  z-index: 1;
  left: 0;
  width: 100%;
  height: var(--hour-height);
  border: 0;
  background: transparent;
  cursor: crosshair;
}
.time-grid__slot:hover {
  background: color-mix(in srgb, var(--color-accent-soft) 55%, transparent);
}
.time-grid__now {
  position: absolute;
  z-index: 4;
  left: 0;
  width: 100%;
  height: 2px;
  background: var(--color-danger);
  animation: now-pulse 2s ease-in-out infinite;
  pointer-events: none;
}
.time-grid__now::before {
  position: absolute;
  top: -3px;
  left: -3px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: inherit;
  content: '';
}
.time-grid__lane :deep(.event-block) {
  z-index: 3;
}
.time-grid__lane :deep(.event-block__resize) {
  z-index: 2;
}
.time-grid :focus-visible {
  outline: 3px solid var(--color-accent);
  outline-offset: -2px;
}
@keyframes now-pulse {
  50% {
    opacity: 0.55;
  }
}
@media (max-width: 48rem) {
  .time-grid {
    overflow: auto;
    overscroll-behavior: contain;
    touch-action: pan-x pan-y;
  }
  .time-grid__header,
  .time-grid__all-day,
  .time-grid__body {
    min-width: 39rem;
    grid-template-columns: 3rem repeat(var(--day-count, 7), minmax(8rem, 1fr));
  }
  .time-grid--three .time-grid__header,
  .time-grid--three .time-grid__all-day,
  .time-grid--three .time-grid__body {
    min-width: 34rem;
    grid-template-columns: 3rem repeat(3, minmax(9rem, 1fr));
  }
}
@media (prefers-reduced-motion: reduce) {
  .time-grid__now {
    animation: none;
  }
}
</style>
