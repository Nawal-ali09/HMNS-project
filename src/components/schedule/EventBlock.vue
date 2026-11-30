<template>
  <button
    type="button"
    :data-event-id="item.event?.id"
    :data-occurrence-date="item.occurrenceDate"
    class="event-block"
    :class="[`event-block--${item.kind}`, colorClass, { 'has-conflict': item.conflict }]"
    :style="blockStyle"
    :aria-label="ariaLabel"
    :draggable="item.kind === 'event'"
    @click.stop="handleClick"
    @dragstart="startDrag"
    @pointerdown="startResize"
  >
    <span class="event-block__kind">{{
      item.kind === 'class'
        ? 'Class'
        : item.kind === 'deadline'
          ? 'Due'
          : item.event?.personal
            ? 'Personal'
            : 'Event'
    }}</span>
    <strong>{{ item.title }}</strong>
    <small v-if="item.kind !== 'deadline'"
      >{{ formatTime(item.start) }}–{{ formatTime(item.end) }}</small
    >
    <span v-if="item.conflict" class="event-block__conflict" aria-label="Overlaps another event"
      >!</span
    >
    <span v-if="item.kind === 'event'" class="event-block__resize" aria-hidden="true" />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ScheduleItem } from '@/composables/useSchedule'

const props = defineProps<{
  item: ScheduleItem
  minHour: number
  maxHour: number
  allDay?: boolean
}>()
const emit = defineEmits<{
  open: [item: ScheduleItem]
  dropEvent: [payload: { id: number; occurrenceDate: string; date: Date; minute: number }]
  resizeEvent: [payload: { item: ScheduleItem; end: Date }]
}>()
const colorClass = computed(
  () => `event-block--${props.item.course?.color ?? props.item.event?.color ?? 'accent'}`,
)
const blockStyle = computed(() => {
  const start = props.item.start.getHours() * 60 + props.item.start.getMinutes()
  const end = props.item.end.getHours() * 60 + props.item.end.getMinutes()
  const range = (props.maxHour - props.minHour) * 60
  const top = ((start - props.minHour * 60) / range) * 100
  const height = Math.max(3, ((end - start) / range) * 100)
  return {
    top: `${Math.max(0, top)}%`,
    height: `${Math.min(height, 100 - Math.max(0, top))}%`,
    left: `calc(${(props.item.column / props.item.columns) * 100}% + var(--space-1))`,
    width: `calc(${100 / props.item.columns}% - var(--space-2))`,
  }
})
const ariaLabel = computed(() => {
  const day = props.item.start.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
  return `${props.item.title}, ${formatTime(props.item.start)} to ${formatTime(props.item.end)}, ${day}${props.item.kind === 'class' ? ', class' : props.item.kind === 'deadline' ? ', assignment deadline' : ''}`
})

function formatTime(date: Date) {
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}
function handleClick(event: MouseEvent) {
  if (event.target instanceof HTMLElement && event.target.closest('.event-block__resize')) return
  emit('open', props.item)
}
function startDrag(event: DragEvent) {
  if (!props.item.event || !event.dataTransfer) return
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData(
    'text/plain',
    JSON.stringify({
      id: props.item.event.id,
      occurrenceDate: props.item.occurrenceDate,
      duration: props.item.end.getTime() - props.item.start.getTime(),
    }),
  )
}
function startResize(event: PointerEvent) {
  if (
    !(event.target instanceof HTMLElement) ||
    !event.target.classList.contains('event-block__resize') ||
    !props.item.event
  )
    return
  event.preventDefault()
  event.stopPropagation()
  const lane =
    event.currentTarget instanceof HTMLElement
      ? event.currentTarget.closest<HTMLElement>('[data-day-key]')
      : null
  if (!lane) return
  const bounds = lane.getBoundingClientRect()
  const handlePointerUp = (upEvent: PointerEvent) => {
    const ratio = Math.max(0, Math.min(1, (upEvent.clientY - bounds.top) / bounds.height))
    const total = (props.maxHour - props.minHour) * 60
    const minute = Math.round((props.minHour * 60 + ratio * total) / 15) * 15
    const end = new Date(props.item.start)
    end.setHours(Math.floor(minute / 60), minute % 60, 0, 0)
    if (end > props.item.start) emit('resizeEvent', { item: props.item, end })
    window.removeEventListener('pointerup', handlePointerUp)
  }
  window.addEventListener('pointerup', handlePointerUp, { once: true })
}
</script>

<style scoped>
.event-block {
  position: absolute;
  z-index: 3;
  display: grid;
  align-content: start;
  justify-items: start;
  gap: 1px;
  overflow: hidden;
  padding: var(--space-1) var(--space-2);
  border: 1px solid color-mix(in srgb, currentColor 26%, transparent);
  border-radius: var(--radius-control);
  background: var(--color-accent-soft);
  color: var(--color-accent);
  text-align: left;
  cursor: pointer;
  transition:
    filter var(--duration-fast) ease,
    box-shadow var(--duration-fast) ease;
}
.event-block:hover,
.event-block:focus-visible {
  z-index: 5;
  filter: saturate(1.15);
  box-shadow: var(--shadow-popover);
}
.event-block strong {
  overflow: hidden;
  max-width: 100%;
  font-size: var(--text-small);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.event-block small,
.event-block__kind {
  opacity: 0.85;
  font-size: var(--text-caption);
}
.event-block__kind {
  text-transform: uppercase;
  letter-spacing: 0.03em;
}
.event-block--info {
  background: var(--color-info-soft);
  color: var(--color-info);
}
.event-block--success {
  background: var(--color-success-soft);
  color: var(--color-success);
}
.event-block--warning,
.event-block--warm {
  background: var(--color-warning-soft);
  color: var(--color-warning);
}
.event-block--danger {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}
.event-block--neutral {
  background: var(--color-surface-muted);
  color: var(--color-text-secondary);
}
.event-block--class {
  border-style: dashed;
}
.event-block--deadline {
  position: relative;
  top: auto !important;
  left: auto !important;
  width: auto !important;
  height: auto !important;
  min-height: 2rem;
  background: var(--color-warning-soft);
  color: var(--color-warning);
}
.event-block__conflict {
  position: absolute;
  top: var(--space-1);
  right: var(--space-1);
  display: grid;
  width: 1rem;
  height: 1rem;
  place-items: center;
  border-radius: var(--radius-pill);
  background: var(--color-danger);
  color: white;
  font-size: var(--text-caption);
  font-weight: 700;
}
.event-block__resize {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 8px;
  cursor: ns-resize;
}
.event-block__resize::after {
  position: absolute;
  right: 35%;
  bottom: 3px;
  left: 35%;
  height: 2px;
  border-radius: var(--radius-pill);
  background: currentColor;
  opacity: 0.65;
  content: '';
}
.event-block:focus-visible {
  outline: 3px solid var(--color-accent);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .event-block {
    transition: none;
  }
}
</style>
