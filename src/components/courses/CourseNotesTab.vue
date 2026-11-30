<template>
  <section class="course-tab-content" aria-labelledby="course-notes-heading">
    <div class="course-tab-heading">
      <div>
        <h3 id="course-notes-heading">Notes</h3>
        <p>{{ notes.length }} linked {{ notes.length === 1 ? 'note' : 'notes' }}</p>
      </div>
      <RouterLink class="ui-button ui-button--primary" :to="addLink">Add note</RouterLink>
    </div>
    <div v-if="notes.length" class="course-linked-list">
      <RouterLink
        v-for="note in notes"
        :key="note.id"
        class="course-note-row"
        :to="{ path: '/notes', query: { note: String(note.id) } }"
      >
        <strong>{{ note.title }}</strong>
        <span>{{ note.content }}</span>
      </RouterLink>
    </div>
    <AppEmptyState
      v-else
      title="No notes yet"
      description="Save lecture notes and useful details for this course."
    >
      <template #action
        ><RouterLink class="ui-button ui-button--primary" :to="addLink"
          >Create a note</RouterLink
        ></template
      >
    </AppEmptyState>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import type { Course, Note } from '@/services/localData'

const props = defineProps<{ course: Course; notes: Note[] }>()
const addLink = computed(() => ({
  path: '/notes',
  query: { create: '1', course: String(props.course.id) },
}))
</script>
