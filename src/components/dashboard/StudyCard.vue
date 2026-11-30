<template>
  <AppCard class="dashboard-card" aria-labelledby="dashboard-study-title">
    <header class="dashboard-card__header">
      <div>
        <h2 id="dashboard-study-title">Study</h2>
        <p>Build a steady focus rhythm.</p>
      </div>
      <Clock3 :size="19" aria-hidden="true" />
    </header>
    <FocusTimer :courses="courses" @complete="emit('complete')" />
    <StudyChart
      :data="weeklyStudy"
      :total-minutes="weeklyMinutes"
      :streak="streak"
      :today="today"
    />
  </AppCard>
</template>

<script setup lang="ts">
import { Clock3 } from '@lucide/vue'
import AppCard from '@/components/ui/AppCard.vue'
import FocusTimer from '@/components/dashboard/FocusTimer.vue'
import StudyChart from '@/components/dashboard/StudyChart.vue'
import type { Course } from '@/services/localData'

const emit = defineEmits<{ complete: [] }>()
defineProps<{
  courses: Course[]
  weeklyStudy: { date: string; minutes: number }[]
  weeklyMinutes: number
  streak: number
  today: Date
}>()
</script>
