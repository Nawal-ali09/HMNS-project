<template>
  <TimeGrid
    :days="days"
    :items="items"
    :selected-date="selectedDate"
    label="Weekly calendar"
    @open="emit('open', $event)"
    @create="(day, hour, start, end) => emit('create', day, hour, start, end)"
    @select-day="emit('selectDate', $event)"
    @move="emit('move', $event)"
    @resize="emit('resize', $event)"
  />
</template>

<script setup lang="ts">
import TimeGrid from '@/components/schedule/TimeGrid.vue'
import type { ScheduleItem } from '@/composables/useSchedule'

defineProps<{ days: Date[]; items: ScheduleItem[]; selectedDate: Date }>()
const emit = defineEmits<{
  open: [item: ScheduleItem]
  create: [day: Date, hour: number, start?: number, end?: number]
  selectDate: [date: Date]
  move: [payload: { id: number; occurrenceDate: string; date: Date; minute: number }]
  resize: [payload: { item: ScheduleItem; end: Date }]
}>()
</script>
