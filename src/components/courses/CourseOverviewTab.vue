<template>
  <section class="course-tab-content" aria-labelledby="course-overview-heading">
    <h3 id="course-overview-heading">Course overview</h3>
    <div class="course-overview-stats">
      <article class="course-overview-stat">
        <span>Pending assignments</span>
        <strong>{{ pendingAssignments.length }}</strong>
      </article>
      <article class="course-overview-stat">
        <span>Notes</span>
        <strong>{{ notes.length }}</strong>
      </article>
      <article class="course-overview-stat">
        <span>PDF resources</span>
        <strong>{{ resources.length }}</strong>
      </article>
    </div>
    <div class="course-overview-columns">
      <AppCard class="course-overview-card">
        <h4>Next due assignment</h4>
        <template v-if="nextAssignment">
          <strong>{{ nextAssignment.title }}</strong>
          <span>{{ formatDate(nextAssignment.dueDate) }}</span>
        </template>
        <p v-else>No upcoming assignments.</p>
        <RouterLink :to="assignmentLink">View assignments</RouterLink>
      </AppCard>
      <AppCard class="course-overview-card">
        <h4>Next event</h4>
        <template v-if="nextEvent">
          <strong>{{ nextEvent.title }}</strong>
          <span>{{ formatEventDate(nextEvent.start) }}</span>
        </template>
        <p v-else>No upcoming events.</p>
        <RouterLink to="/schedule">Open schedule</RouterLink>
      </AppCard>
    </div>
    <div class="course-quick-add" aria-label="Quick add to this course">
      <RouterLink :to="assignmentLink">Add assignment</RouterLink>
      <RouterLink :to="noteLink">Add note</RouterLink>
      <RouterLink :to="resourceLink">Add PDF resource</RouterLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import AppCard from '@/components/ui/AppCard.vue'
import type { Assignment, CalendarEvent, Course, Note, Resource } from '@/services/localData'

const props = defineProps<{
  course: Course
  assignments: Assignment[]
  notes: Note[]
  resources: Resource[]
  events: CalendarEvent[]
}>()

const pendingAssignments = computed(() =>
  props.assignments.filter((assignment) => assignment.status.toLowerCase() === 'pending'),
)
const nextAssignment = computed(
  () =>
    [...props.assignments]
      .filter(
        (assignment) =>
          assignment.status.toLowerCase() !== 'graded' &&
          new Date(`${assignment.dueDate.split('T')[0]}T23:59:59`).getTime() >= Date.now(),
      )
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0] ?? null,
)
const nextEvent = computed(
  () =>
    [...props.events]
      .filter((event) => new Date(event.start).getTime() >= Date.now())
      .sort((a, b) => a.start.localeCompare(b.start))[0] ?? null,
)
const assignmentLink = computed(() => ({
  path: '/assignments',
  query: { create: '1', course: String(props.course.id) },
}))
const noteLink = computed(() => ({
  path: '/notes',
  query: { create: '1', courseId: String(props.course.id) },
}))
const resourceLink = computed(() => ({
  path: '/resources',
  query: { upload: '1', course: String(props.course.id) },
}))

function formatDate(value: string) {
  const date = new Date(`${value.split('T')[0]}T00:00:00`)
  return Number.isFinite(date.getTime())
    ? date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Date not set'
}

function formatEventDate(value: string) {
  const date = new Date(value)
  return Number.isFinite(date.getTime())
    ? date.toLocaleString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : 'Date not set'
}
</script>
