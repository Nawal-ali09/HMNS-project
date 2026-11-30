<template>
  <AppCard
    class="dashboard-card dashboard-card--assignments"
    aria-labelledby="dashboard-assignments-title"
  >
    <header class="dashboard-card__header">
      <div>
        <h2 id="dashboard-assignments-title">Upcoming assignments</h2>
        <p>{{ assignments.length }} pending</p>
      </div>
      <RouterLink class="dashboard-card__link" to="/assignments"
        >View all assignments <ArrowRight :size="15"
      /></RouterLink>
    </header>
    <div v-if="assignments.length" class="dashboard-assignment-list" role="list">
      <RouterLink
        v-for="assignment in assignments"
        :key="assignment.id"
        class="dashboard-assignment-row"
        role="listitem"
        :to="{ path: '/assignments', query: { assignment: String(assignment.id) } }"
      >
        <span class="dashboard-assignment-row__copy">
          <strong>{{ assignment.title }}</strong>
          <StatusBadge v-if="assignment.course" tone="info">{{ assignment.course }}</StatusBadge>
          <small v-else>No course</small>
        </span>
        <DueChip :assignment="assignment" />
      </RouterLink>
    </div>
    <AppEmptyState
      v-else
      title="You're all caught up"
      description="No pending assignments right now."
    >
      <template #icon><Check :size="22" /></template>
      <template #action
        ><RouterLink
          class="ui-button ui-button--secondary"
          :to="{ path: '/assignments', query: { create: '1' } }"
          >Add assignment</RouterLink
        ></template
      >
    </AppEmptyState>
  </AppCard>
</template>

<script setup lang="ts">
import { ArrowRight, Check } from '@lucide/vue'
import DueChip from '@/components/assignments/DueChip.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import type { Assignment } from '@/services/localData'

defineProps<{ assignments: Assignment[] }>()
</script>
