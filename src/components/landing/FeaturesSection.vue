<template>
  <section id="features" class="landing-section landing-features">
    <div class="landing-container">
      <header class="landing-section-heading landing-reveal">
        <span class="landing-eyebrow">One workspace, less scattered</span>
        <h2>Everything that keeps your semester moving</h2>
        <p>Spend less time looking for what you need and more time making progress.</p>
      </header>
      <div class="landing-feature-grid">
        <article
          v-for="feature in features"
          :key="feature.title"
          class="landing-feature-card landing-reveal"
        >
          <span class="landing-feature-card__icon"
            ><component :is="feature.icon" :size="21" aria-hidden="true"
          /></span>
          <h3>{{ feature.title }}</h3>
          <p>{{ feature.description }}</p>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  FileText,
  FolderOpen,
  LayoutDashboard,
  Search,
} from '@lucide/vue'

const features = [
  {
    title: 'Dashboard',
    description: 'See tasks, deadlines, and study progress at a glance.',
    icon: LayoutDashboard,
  },
  {
    title: 'Assignments',
    description: 'Track due dates and coursework status in one list.',
    icon: ClipboardList,
  },
  {
    title: 'Schedule',
    description: 'Plan your week and keep important events in view.',
    icon: CalendarDays,
  },
  { title: 'Courses', description: 'Keep class details and progress together.', icon: BookOpen },
  {
    title: 'Notes',
    description: 'Capture useful ideas and find them again easily.',
    icon: FileText,
  },
  { title: 'PDF resources', description: 'Keep your study PDFs close at hand.', icon: FolderOpen },
  {
    title: 'Global search',
    description: 'Find a task, note, course, or file quickly.',
    icon: Search,
  },
]
</script>
