<template>
  <RouterLink
    v-if="isActive"
    class="dashboard-timer-chip"
    to="/dashboard#study"
    aria-label="Return to your focus timer"
  >
    <span class="dashboard-timer-chip__pulse" aria-hidden="true" />
    <span>{{ formattedTime }}</span>
    <small>{{ status === 'paused' ? 'Paused' : 'Focus' }}</small>
  </RouterLink>
</template>

<script setup lang="ts">
import { useFocusTimer } from '@/composables/useFocusTimer'

const { isActive, status, formattedTime } = useFocusTimer()
</script>
