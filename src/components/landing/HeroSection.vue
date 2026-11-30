<template>
  <section class="landing-hero">
    <div class="landing-container landing-hero__grid">
      <div class="landing-hero__copy landing-reveal">
        <span class="landing-eyebrow"
          ><span class="landing-eyebrow__dot" /> A calmer way to study</span
        >
        <h1>Your whole semester,<br /><span>in one place.</span></h1>
        <p>
          Bring your courses, deadlines, schedule, notes, and study resources together—and make room
          to focus on learning.
        </p>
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
        class="landing-hero__visual landing-reveal"
        aria-label="Preview of the HMNS student dashboard"
      >
        <div class="landing-orbit landing-orbit--one" />
        <div class="landing-orbit landing-orbit--two" />
        <div class="landing-mini-dashboard">
          <div class="landing-mini-dashboard__top">
            <div class="landing-mini-brand">
              <span class="landing-mini-brand__mark">H</span><strong>Good morning, Alex</strong
              ><small>Wednesday, November 12</small>
            </div>
            <span class="landing-avatar" aria-label="Student profile">A</span>
          </div>
          <div class="landing-mini-next">
            <div>
              <small>UP NEXT</small><span class="landing-mini-next__title">Research essay</span
              ><span class="landing-mini-next__course">Introduction to Biology</span>
            </div>
            <span class="ui-badge ui-badge--warning">Due tomorrow</span>
          </div>
          <div class="landing-mini-dashboard__bottom">
            <div class="landing-mini-tasks">
              <div class="landing-mock-heading">
                <strong>Today's tasks</strong><span>3 items</span>
              </div>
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
              <div class="landing-bars" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></div>
              <div class="landing-bars__labels">
                <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span
                ><span>S</span>
              </div>
            </div>
          </div>
        </div>
        <div class="landing-float-card landing-float-card--course">
          <span class="landing-float-card__icon"><BookOpen :size="16" /></span
          ><span><strong>5 courses</strong><small>Progress is looking good</small></span>
        </div>
        <div class="landing-float-card landing-float-card--done">
          <span class="landing-done-check"><Check :size="14" /></span
          ><span><strong>One step at a time</strong><small>Task completed</small></span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ArrowRight, BookOpen, Check } from '@lucide/vue'

defineProps<{ signedIn: boolean }>()
</script>
