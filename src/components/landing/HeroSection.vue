<template>
  <section class="landing-hero">
    <div class="landing-container landing-hero__grid">
      <div class="landing-hero__copy landing-reveal">
        <span class="landing-eyebrow"
          ><span/> A calmer way to study</span
        >
        <h1>Your whole semester,<br /><span>in one place.</span></h1>
        <p>Courses, deadlines, notes, PDFs and study time, together, so nothing slips.</p>
        <div class="landing-hero__actions">
          <RouterLink
            class="ui-button ui-button--primary landing-button"
            :to="signedIn ? '/dashboard' : '/register'"
          >
            {{ signedIn ? 'Open dashboard' : 'Get started' }}
            <ArrowRight :size="17" aria-hidden="true" />
          </RouterLink>
          <RouterLink class="ui-button ui-button--secondary landing-button" to="/login"
            >Sign in</RouterLink
          >
        </div>
        <div class="landing-hero__proof">
          <Check :size="16" aria-hidden="true" /> Your workspace, saved in your browser
        </div>
      </div>
      <div
        ref="visual"
        class="landing-hero__visual landing-reveal"
        role="img"
        aria-label="Dashboard preview with an assignment due tomorrow, two of three tasks complete, a running focus timer, and weekly study-time chart"
      >
        <div class="landing-hero__mockup landing-motion" aria-hidden="true">
          <div class="landing-orbit landing-orbit--one" />
          <div class="landing-orbit landing-orbit--two" />
          <div class="landing-mini-dashboard">
            <div class="landing-mini-dashboard__top">
              <div class="landing-mini-brand">
                <span class="landing-mini-brand__mark">H</span><strong>Good morning, Alex</strong
                ><small>{{ todayLabel }}</small>
              </div>
              <span class="landing-avatar" aria-label="Student profile">A</span>
            </div>
            <div class="landing-mini-next">
              <div>
                <small>UP NEXT</small><span class="landing-mini-next__title">Research essay</span
                ><span class="landing-mini-next__course">Cell Biology</span>
              </div>
              <span class="ui-badge ui-badge--warning">Due tomorrow</span>
            </div>
            <div class="landing-mini-dashboard__bottom">
              <div class="landing-mini-tasks">
                <div class="landing-mock-heading">
                  <strong>Today's tasks</strong><span>2 of 3</span>
                </div>
                <div class="landing-task-ring" aria-hidden="true"><span>2/3</span></div>
                <div class="landing-mock-task">
                  <i class="is-checked"><Check :size="10" /></i
                  ><span class="is-complete">Review lecture notes</span>
                </div>
                <div class="landing-mock-task"><i /><span>Read chapter 06</span></div>
                <div class="landing-mock-task"><i /><span>Prepare lab questions</span></div>
              </div>
              <div class="landing-mini-chart">
                <div class="landing-mock-heading">
                  <strong>Study time</strong><span>This week</span>
                </div>
                <div class="landing-bars" aria-hidden="true">
                  <i /><i /><i /><i /><i /><i /><i />
                </div>
                <div class="landing-bars__labels">
                  <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span
                  ><span>S</span><span>S</span>
                </div>
              </div>
              <div class="landing-mini-timer">
                <span><Timer :size="13" /> Focus timer</span>
                <strong>24:58</strong>
                <small>Session in progress</small>
              </div>
            </div>
          </div>
          <div class="landing-float-card landing-float-card--course">
            <span class="landing-float-card__icon"><BookOpen :size="16" /></span
            ><span><strong>3 courses linked</strong><small>One connected workspace</small></span>
          </div>
          <div class="landing-float-card landing-float-card--done">
            <span class="landing-done-check"><Check :size="14" /></span
            ><span><strong>One step at a time</strong><small>Task completed</small></span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowRight, BookOpen, Check, Timer } from '@lucide/vue'

defineProps<{ signedIn: boolean }>()
const visual = ref<HTMLElement | null>(null)
const todayLabel = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
}).format(new Date())
let observer: IntersectionObserver | undefined
let frame = 0
let inView = false

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

function updateParallax() {
  if (!inView || prefersReducedMotion() || frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    const element = visual.value
    if (!element) return
    const bounds = element.getBoundingClientRect()
    const offset = Math.max(-12, Math.min(12, (window.innerHeight * 0.5 - bounds.top) * 0.035))
    element.style.setProperty('--hero-parallax-y', `${offset}px`)
  })
}

onMounted(() => {
  if (prefersReducedMotion() || typeof window.IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting
      if (inView) updateParallax()
    },
    { threshold: 0.05 },
  )
  if (visual.value) observer.observe(visual.value)
  window.addEventListener('scroll', updateParallax, { passive: true })
})
onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('scroll', updateParallax)
  if (frame) cancelAnimationFrame(frame)
})
</script>
