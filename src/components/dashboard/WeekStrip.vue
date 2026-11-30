<template>
  <AppCard class="dashboard-card" aria-labelledby="dashboard-week-title">
    <header class="dashboard-card__header">
      <div>
        <h2 id="dashboard-week-title">Week at a glance</h2>
        <p>Classes, events and deadlines.</p>
      </div>
      <RouterLink class="dashboard-card__link" :to="todayLink"
        >Open schedule <ArrowRight :size="15"
      /></RouterLink>
    </header>
    <div class="dashboard-week-strip" role="list">
      <RouterLink
        v-for="day in days"
        :key="day.toISOString()"
        class="dashboard-week-day"
        role="listitem"
        :class="{ 'is-today': sameDay(day, today) }"
        :to="{ path: '/schedule', query: { date: dateKey(day), view: 'day' } }"
        :aria-label="`${day.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}, ${countFor(day)} scheduled items`"
      >
        <span>{{ day.toLocaleDateString(undefined, { weekday: 'short' }) }}</span>
        <strong>{{ day.getDate() }}</strong>
        <span class="dashboard-week-day__dots" aria-hidden="true">
          <i v-for="index in Math.min(3, countFor(day))" :key="index" />
        </span>
        <small>{{ countFor(day) }} {{ countFor(day) === 1 ? 'item' : 'items' }}</small>
      </RouterLink>
    </div>
  </AppCard>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight } from '@lucide/vue'
import AppCard from '@/components/ui/AppCard.vue'
import { dateKey, type ScheduleItem } from '@/composables/useSchedule'

const props = defineProps<{ days: Date[]; items: ScheduleItem[]; today: Date }>()
const todayLink = computed(() => ({
  path: '/schedule',
  query: { date: dateKey(props.today), view: 'week' },
}))
function sameDay(a: Date, b: Date) {
  return dateKey(a) === dateKey(b)
}
function countFor(day: Date) {
  return props.items.filter((item) => dateKey(item.start) === dateKey(day)).length
}
</script>
