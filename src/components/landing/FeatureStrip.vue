<template>
  <section id="features" class="landing-section landing-features">
    <div class="landing-container">
      <header class="landing-section-heading landing-reveal">
        <span class="landing-eyebrow">One semester, connected</span>
        <h2>All the pieces of student life, together.</h2>
        <p>Keep the daily details close so you can spend more energy on learning.</p>
      </header>
      <div class="landing-feature-grid">
        <AppCard
          v-for="feature in features"
          :key="feature.title"
          class="landing-feature-card landing-reveal"
          interactive
        >
          <span class="landing-feature-card__icon">
            <component :is="feature.icon" :size="21" aria-hidden="true" />
          </span>
          <h3>{{ feature.title }}</h3>
          <p>{{ feature.description }}</p>
        </AppCard>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { BookOpen, CalendarDays, ClipboardList, FileText, FolderOpen, Timer } from '@lucide/vue'
import AppCard from '@/components/ui/AppCard.vue'

const features = [
  {
    title: 'Course Hub',
    description: 'Bring each class and its related work together.',
    icon: BookOpen,
  },
  {
    title: 'Assignments board',
    description: 'Track deadlines from pending to graded.',
    icon: ClipboardList,
  },
  {
    title: 'Weekly planner',
    description: 'See classes, events, and due dates by week.',
    icon: CalendarDays,
  },
  {
    title: 'Notes workspace',
    description: 'Capture ideas and find them beside your course.',
    icon: FileText,
  },
  {
    title: 'PDF library',
    description: 'Keep study materials organized and close by.',
    icon: FolderOpen,
  },
  {
    title: 'Focus timer + study stats',
    description: 'Make focused time visible, one session at a time.',
    icon: Timer,
  },
]
</script>
