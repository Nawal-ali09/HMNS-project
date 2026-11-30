<template>
  <section class="landing-section landing-connected-section">
    <div class="landing-container">
      <header class="landing-section-heading landing-reveal">
        <span class="landing-eyebrow">It all stays connected</span>
        <h2>One course can hold the whole story.</h2>
        <p>
          Move from a class to its assignments, notes, PDFs, or schedule without losing context.
        </p>
      </header>
      <div class="landing-connected landing-reveal" @mouseleave="active = ''">
        <svg class="landing-connected__lines" viewBox="0 0 760 340" aria-hidden="true">
          <path
            :class="{ 'is-active': active === 'assignments' }"
            d="M380 170 C260 170 245 70 145 70"
          />
          <path
            :class="{ 'is-active': active === 'notes' }"
            d="M380 170 C260 170 245 270 145 270"
          />
          <path :class="{ 'is-active': active === 'pdfs' }" d="M380 170 C500 170 515 70 615 70" />
          <path
            :class="{ 'is-active': active === 'schedule' }"
            d="M380 170 C500 170 515 270 615 270"
          />
        </svg>
        <div class="landing-connected__center">
          <span><BookOpen :size="23" aria-hidden="true" /></span>
          <strong>Courses</strong>
          <small>Your semester's home base</small>
        </div>
        <button
          v-for="node in nodes"
          :key="node.id"
          type="button"
          :class="[
            'landing-connected__node',
            `is-${node.position}`,
            { 'is-active': active === node.id },
          ]"
          @mouseenter="active = node.id"
          @focus="active = node.id"
          @click="active = active === node.id ? '' : node.id"
        >
          <component :is="node.icon" :size="18" aria-hidden="true" />
          <strong>{{ node.title }}</strong>
          <small>{{ node.description }}</small>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { BookOpen, CalendarDays, ClipboardList, FileText, FolderOpen } from '@lucide/vue'

const active = ref('')
const nodes = [
  {
    id: 'assignments',
    title: 'Assignments',
    description: 'Deadlines stay with their course.',
    position: 'top-left',
    icon: ClipboardList,
  },
  {
    id: 'notes',
    title: 'Notes',
    description: 'Keep class ideas close at hand.',
    position: 'bottom-left',
    icon: FileText,
  },
  {
    id: 'pdfs',
    title: 'PDFs',
    description: 'Find the right reading in context.',
    position: 'top-right',
    icon: FolderOpen,
  },
  {
    id: 'schedule',
    title: 'Schedule',
    description: 'See when class meets next.',
    position: 'bottom-right',
    icon: CalendarDays,
  },
]
</script>
