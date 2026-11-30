<template>
  <section id="how-it-works" class="landing-section landing-steps-section">
    <div class="landing-container">
      <header class="landing-section-heading landing-reveal">
        <span class="landing-eyebrow">A simple place to begin</span>
        <h2>Three steps toward a more organized semester.</h2>
      </header>
      <div class="landing-steps">
        <article
          v-for="(step, index) in steps"
          :key="step.title"
          class="landing-step landing-reveal"
        >
          <span class="landing-step__number">0{{ index + 1 }}</span>
          <span class="landing-step__icon"
            ><component :is="step.icon" :size="21" aria-hidden="true"
          /></span>
          <h3>{{ step.title }}</h3>
          <p>{{ step.description }}</p>
          <span v-if="index < steps.length - 1" class="landing-step__connector" aria-hidden="true"
            ><ArrowRight :size="18"
          /></span>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ArrowRight, BookOpen, ClipboardList, UserRoundPlus } from '@lucide/vue'

const steps = [
  {
    title: 'Create your account',
    description: 'Set up your student profile and open your personal workspace.',
    icon: UserRoundPlus,
  },
  {
    title: 'Add courses and assignments',
    description: 'Bring in class details, coursework, events, and study materials.',
    icon: BookOpen,
  },
  {
    title: 'Stay on top of deadlines',
    description: 'Check your dashboard and take the next small step with confidence.',
    icon: ClipboardList,
  },
]
</script>
