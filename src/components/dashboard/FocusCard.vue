<template>
  <AppCard class="dashboard-card dashboard-focus" aria-labelledby="dashboard-focus-title">
    <div class="dashboard-card__eyebrow"><label :size="16" aria-hidden="true" />Up next</div>
    <template v-if="item">
      <div class="dashboard-focus__content">
        <div>
          <h2 id="dashboard-focus-title">{{ item.title }}</h2>
          <div class="dashboard-meta">
            <StatusBadge v-if="item.course" :tone="item.kind === 'class' ? 'info' : 'accent'">
              <CourseIcon :emoji="item.course.emoji" :size="14" />
              {{ item.course.title }}
            </StatusBadge>
            <StatusBadge v-else tone="neutral">
              {{
                item.kind === 'assignment' ? item.assignment?.course || 'Assignment' : 'Personal'
              }}
            </StatusBadge>
            <span class="dashboard-relative">{{ item.relative }}</span>
          </div>
        </div>
        <RouterLink class="ui-button ui-button--primary" :to="itemTo">
          {{ item.kind === 'assignment' ? 'View assignment' : 'Open schedule' }}
          <ArrowRight :size="16" aria-hidden="true" />
        </RouterLink>
      </div>
    </template>
    <AppEmptyState
      v-else
      title="You're all caught up"
      description="Nothing urgent is waiting. Take a look at your schedule."
    >
      <template #icon><Check :size="22" /></template>
      <template #action
        ><RouterLink class="ui-button ui-button--secondary" to="/schedule"
          >Open schedule</RouterLink
        ></template
      >
    </AppEmptyState>
  </AppCard>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight, Check, } from '@lucide/vue'
import type { RouteLocationRaw } from 'vue-router'
import CourseIcon from '@/components/courses/CourseIcon.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import type { DashboardFocusItem } from '@/composables/useDashboard'
import { dateKey } from '@/composables/useSchedule'

const props = defineProps<{ item: DashboardFocusItem | null }>()
const itemTo = computed<RouteLocationRaw>(() => {
  if (props.item?.assignment)
    return { path: '/assignments', query: { assignment: String(props.item.assignment.id) } }
  const date = props.item?.scheduleItem?.start ?? new Date()
  return { path: '/schedule', query: { date: dateKey(date), view: 'day' } }
})
</script>
