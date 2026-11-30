<template>
  <AppCard
    class="dashboard-card dashboard-card--recent-notes"
    aria-labelledby="dashboard-notes-title"
  >
    <header class="dashboard-card__header">
      <div>
        <h2 id="dashboard-notes-title">Recent notes</h2>
        <p>Your latest saved thoughts.</p>
      </div>
      <RouterLink class="dashboard-card__link" to="/notes"
        >View all notes <ArrowRight :size="15"
      /></RouterLink>
    </header>
    <div v-if="notes.length" class="dashboard-recent-list">
      <RouterLink
        v-for="note in notes"
        :key="note.id"
        class="dashboard-recent-row"
        :to="{ path: '/notes', query: { note: String(note.id) } }"
      >
        <span class="dashboard-recent-row__icon"><FileText :size="17" /></span>
        <span class="dashboard-recent-row__copy">
          <strong>{{ note.title || 'Untitled note' }}</strong>
          <small>{{ preview(note.content) }}</small>
          <StatusBadge v-if="courseFor(note)" tone="accent">
            <CourseIcon :emoji="courseFor(note)?.emoji" :size="14" />
            {{ courseFor(note)?.title }}
          </StatusBadge>
        </span>
        <ArrowRight :size="15" aria-hidden="true" />
      </RouterLink>
    </div>
    <AppEmptyState v-else title="No notes yet" description="Save a thought or reminder for later.">
      <template #icon><FileText :size="22" /></template>
      <template #action
        ><RouterLink
          class="ui-button ui-button--secondary"
          :to="{ path: '/notes', query: { create: '1' } }"
          >Write a note</RouterLink
        ></template
      >
    </AppEmptyState>
  </AppCard>
</template>

<script setup lang="ts">
import { ArrowRight, FileText } from '@lucide/vue'
import CourseIcon from '@/components/courses/CourseIcon.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import type { Course, Note } from '@/services/localData'

const props = defineProps<{ notes: Note[]; courses: Course[] }>()
function courseFor(note: Note) {
  return props.courses.find((course) => course.id === note.courseId)
}
function preview(content: string) {
  const text = content.replace(/\s+/g, ' ').trim()
  return text.length > 100 ? `${text.slice(0, 100)}…` : text || 'No preview available.'
}
</script>
