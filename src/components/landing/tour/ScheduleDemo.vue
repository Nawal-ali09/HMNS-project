<template>
  <div class="tour-schedule-demo">
    <header class="tour-schedule-heading">
      <div>
        <small>WEEK VIEW · NOV 30 – DEC 6</small>
        <h3>Your week at a glance</h3>
      </div>
      <span class="tour-now-label"><i /> Now</span>
    </header>
    <p class="tour-schedule-hint">Click an empty time slot to add a sample event.</p>
    <div class="tour-week-grid" role="grid" aria-label="Sample weekly schedule">
      <div class="tour-week-grid__head" role="row">
        <span role="columnheader">Time</span>
        <span v-for="day in days" :key="day" role="columnheader">{{ day }}</span>
      </div>
      <div v-for="(slot, slotIndex) in slots" :key="slot" class="tour-week-grid__row" role="row">
        <time>{{ slot }}</time>
        <button
          v-for="(day, dayIndex) in days"
          :key="day"
          type="button"
          role="gridcell"
          :aria-label="`${day}, ${slot}${eventAt(dayIndex, slotIndex) ? `: ${eventAt(dayIndex, slotIndex)?.title}` : ', add event'}`"
          :class="['tour-week-slot', eventAt(dayIndex, slotIndex)?.type]"
          @click="addEvent(dayIndex, slotIndex)"
        >
          <span v-if="eventAt(dayIndex, slotIndex)" class="tour-week-event">
            <Flag
              v-if="eventAt(dayIndex, slotIndex)?.type === 'deadline'"
              :size="12"
              aria-hidden="true"
            />
            {{ eventAt(dayIndex, slotIndex)?.title }}
          </span>
          <Plus v-else :size="12" aria-hidden="true" />
        </button>
      </div>
      <div class="tour-week-now-line" aria-hidden="true"><span>NOW</span></div>
    </div>
    <p class="visually-hidden" aria-live="polite">{{ announcement }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Flag, Plus } from '@lucide/vue'
import { demoSchedule } from '@/components/landing/demoData'

const days = ['Mon 30', 'Tue 1', 'Wed 2', 'Thu 3', 'Fri 4']
const slots = ['9 AM', '11 AM', '1 PM', '3 PM']
const events = ref([
  { day: 0, slot: 0, title: demoSchedule[0].title, type: 'class' },
  { day: 2, slot: 1, title: demoSchedule[1].title, type: 'deadline' },
  { day: 3, slot: 2, title: demoSchedule[2].title, type: 'event' },
])
const announcement = ref('')

function eventAt(day: number, slot: number) {
  return events.value.find((item) => item.day === day && item.slot === slot)
}
function addEvent(day: number, slot: number) {
  const existing = eventAt(day, slot)
  if (existing) {
    announcement.value = `${existing.title} is at ${days[day]}, ${slots[slot]}.`
    return
  }
  const title = 'Study block'
  events.value.push({ day, slot, title, type: 'event' })
  announcement.value = `${title} added on ${days[day]} at ${slots[slot]}.`
}
</script>
