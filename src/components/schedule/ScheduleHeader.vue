<template>
  <div
    class="schedule-header"
    @pointerdown="startSwipe"
    @pointerup="finishSwipe"
    @pointercancel="swipeStart = null"
  >
    <AppPageHeader title="Schedule" subtitle="Plan your classes, deadlines and personal events.">
      <template #actions>
        <AppButton class="schedule-header__today" variant="secondary" @click="emit('today')">
          Today
        </AppButton>
        <div class="schedule-header__nav" aria-label="Calendar navigation">
          <AppButton
            variant="ghost"
            icon-only
            aria-label="Previous date range"
            @click="emit('move', -1)"
          >
            <ChevronLeft :size="18" />
          </AppButton>
          <AppButton
            variant="ghost"
            icon-only
            aria-label="Next date range"
            @click="emit('move', 1)"
          >
            <ChevronRight :size="18" />
          </AppButton>
        </div>
        <strong class="schedule-header__range">{{ rangeLabel }}</strong>
        <div class="schedule-header__views" role="group" aria-label="Calendar view">
          <button
            v-for="option in views"
            :key="option.value"
            :aria-pressed="view === option.value"
            @click="emit('update:view', option.value)"
          >
            {{ option.label }}
          </button>
        </div>
        <AppButton class="schedule-header__add" @click="emit('create')">
          <Plus :size="17" /> Add event
        </AppButton>
      </template>
    </AppPageHeader>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ChevronLeft, ChevronRight, Plus } from '@lucide/vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppPageHeader from '@/components/ui/AppPageHeader.vue'
import type { ScheduleView } from '@/composables/useSchedule'

defineProps<{ rangeLabel: string; view: ScheduleView }>()
const emit = defineEmits<{
  today: []
  move: [direction: number]
  create: []
  'update:view': [view: ScheduleView]
}>()
const views = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
] as const
const swipeStart = ref<{ x: number; y: number } | null>(null)

function startSwipe(event: PointerEvent) {
  if (
    event.pointerType === 'mouse' ||
    window.matchMedia('(min-width: 48rem)').matches ||
    (event.target instanceof Element && event.target.closest('button, a, input, select'))
  ) {
    swipeStart.value = null
    return
  }
  swipeStart.value = { x: event.clientX, y: event.clientY }
}

function finishSwipe(event: PointerEvent) {
  const start = swipeStart.value
  swipeStart.value = null
  if (!start) return
  const deltaX = event.clientX - start.x
  const deltaY = event.clientY - start.y
  if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.3) return
  emit('move', deltaX < 0 ? 1 : -1)
}
</script>

<style scoped>
.schedule-header {
  display: grid;
  gap: var(--space-3);
  touch-action: pan-y;
}
.schedule-header :deep(.ui-page-header) {
  align-items: flex-start;
}
.schedule-header__nav,
.schedule-header__views {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}
.schedule-header__range {
  align-self: center;
  color: var(--color-text);
  white-space: nowrap;
}
.schedule-header__views {
  padding: var(--space-1);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
}
.schedule-header__views button {
  padding: var(--space-2) var(--space-3);
  border: 0;
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--color-text-secondary);
  cursor: pointer;
}
.schedule-header__views button[aria-pressed='true'] {
  background: var(--color-accent-soft);
  color: var(--color-accent);
  font-weight: 650;
}
.schedule-header :focus-visible {
  outline: 3px solid var(--color-accent);
  outline-offset: 2px;
}
@media (max-width: 63.99rem) {
  .schedule-header :deep(.ui-page-header) {
    flex-direction: column;
  }
  .schedule-header :deep(.ui-page-header__actions) {
    width: 100%;
    justify-content: flex-start;
  }
  .schedule-header__range {
    order: -1;
    width: 100%;
  }
}
@media (max-width: 48rem) {
  .schedule-header :deep(.ui-page-header__actions) {
    display: grid;
    width: 100%;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
  }
  .schedule-header__range {
    grid-column: 1 / -1;
    grid-row: 1;
    white-space: normal;
  }
  .schedule-header__today {
    grid-column: 1;
    grid-row: 2;
  }
  .schedule-header__nav {
    grid-column: 2;
    grid-row: 2;
    justify-self: center;
  }
  .schedule-header__add {
    grid-column: 3;
    grid-row: 2;
  }
  .schedule-header__views {
    width: 100%;
    grid-column: 1 / -1;
    grid-row: 3;
  }
  .schedule-header__views button {
    flex: 1;
  }
}
@media (max-width: 48rem) {
  .schedule-header :deep(.ui-page-header__actions) {
    gap: var(--space-1);
  }
  .schedule-header__views button {
    padding-inline: var(--space-2);
  }
}
</style>
