<template>
  <AppCard
    class="dashboard-card dashboard-get-started"
    aria-labelledby="dashboard-get-started-title"
  >
    <header class="dashboard-card__header">
      <div>
        <h2 id="dashboard-get-started-title">Get started</h2>
        <p>Set up your learning workspace one step at a time.</p>
      </div>
      <Sparkles :size="20" aria-hidden="true" />
    </header>
    <ol class="dashboard-get-started__list">
      <li v-for="step in steps" :key="step.label" :class="{ 'is-done': step.done }">
        <span class="dashboard-get-started__check" aria-hidden="true"
          ><Check v-if="step.done" :size="15" /><span v-else
        /></span>
        <span>{{ step.label }}</span>
        <RouterLink v-if="!step.done" :to="step.to" class="dashboard-card__link"
          >{{ step.action }} <ArrowRight :size="14"
        /></RouterLink>
      </li>
    </ol>
    <AppButton variant="secondary" @click="emit('load-sample-data')">
      Explore with sample data
    </AppButton>
  </AppCard>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight, Check, Sparkles } from '@lucide/vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppButton from '@/components/ui/AppButton.vue'

const emit = defineEmits<{ 'load-sample-data': [] }>()

const props = defineProps<{
  courses: number
  assignments: number
  notes: number
  sessions: number
}>()
const steps = computed(() => [
  {
    label: 'Add a course',
    action: 'Add course',
    to: { path: '/courses', query: { create: '1' } },
    done: props.courses > 0,
  },
  {
    label: 'Add an assignment',
    action: 'Add assignment',
    to: { path: '/assignments', query: { create: '1' } },
    done: props.assignments > 0,
  },
  {
    label: 'Write a note',
    action: 'Write note',
    to: { path: '/notes', query: { create: '1' } },
    done: props.notes > 0,
  },
  {
    label: 'Start a study timer',
    action: 'Start timer',
    to: '/dashboard#study',
    done: props.sessions > 0,
  },
])
</script>
