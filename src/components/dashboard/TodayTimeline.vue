<template>
  <AppCard class="dashboard-card" aria-labelledby="dashboard-timeline-title">
    <header class="dashboard-card__header">
      <div>
        <h2 id="dashboard-timeline-title">Today's timeline</h2>
        <p>{{ items.length }} classes, events and deadlines</p>
      </div>
      <RouterLink class="dashboard-card__link" :to="todayLink"
        >Open schedule <ArrowRight :size="15"
      /></RouterLink>
    </header>
    <div v-if="items.length" class="dashboard-timeline">
      <RouterLink
        v-for="item in items"
        :key="item.key"
        class="dashboard-timeline__item"
        :to="linkFor(item)"
      >
        <time>{{ item.allDay ? 'All day' : timeLabel(item.start) }}</time>
        <span class="dashboard-timeline__marker" :class="`is-${item.kind}`" aria-hidden="true">
          {{ item.kind === 'class' ? 'C' : item.kind === 'deadline' ? '!' : 'E' }}
        </span>
        <span class="dashboard-timeline__copy">
          <strong>{{ item.title }}</strong>
          <small
            >{{ item.kind === 'class' ? 'Class' : item.kind === 'deadline' ? 'Deadline' : 'Event'
            }}<template v-if="item.course"> · {{ item.course.title }}</template></small
          >
        </span>
        <ArrowRight :size="15" aria-hidden="true" />
      </RouterLink>
    </div>
    <AppEmptyState
      v-else
      title="Nothing scheduled today"
      description="Your classes, events and deadlines will appear here."
    >
      <template #action>
        <RouterLink
          class="ui-button ui-button--secondary"
          :to="{ path: '/schedule', query: { create: '1' } }"
        >
          Add an event
        </RouterLink>
      </template>
    </AppEmptyState>
  </AppCard>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight } from '@lucide/vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import { dateKey, type ScheduleItem } from '@/composables/useSchedule'

const props = defineProps<{ items: ScheduleItem[]; now: Date }>()
const todayLink = computed(() => ({
  path: '/schedule',
  query: { date: dateKey(props.now), view: 'day' },
}))

function timeLabel(date: Date) {
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}
function linkFor(item: ScheduleItem) {
  if (item.assignment)
    return { path: '/assignments', query: { assignment: String(item.assignment.id) } }
  return { path: '/schedule', query: { date: dateKey(item.start), view: 'day' } }
}
</script>
