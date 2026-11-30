<template>
  <aside ref="rootElement" class="notes-list-pane" aria-label="Notes list">
    <header class="notes-list-pane__header">
      <div>
        <h2>Notes</h2>
        <span>{{ allNotes.length }} {{ allNotes.length === 1 ? 'note' : 'notes' }}</span>
      </div>
      <AppButton aria-label="Create a new note" @click="$emit('new-note')">
        <Plus :size="16" aria-hidden="true" />
        New note
      </AppButton>
    </header>

    <SearchField
      ref="searchField"
      v-model="searchModel"
      class="notes-list-search"
      placeholder="Search title or content"
      label="Search notes by title or content"
    />

    <div class="notes-filter-chips" role="group" aria-label="Filter notes">
      <button
        type="button"
        :aria-pressed="activeFilter === 'all'"
        :class="{ 'is-active': activeFilter === 'all' }"
        @click="$emit('update:activeFilter', 'all')"
      >
        All
      </button>
      <button
        type="button"
        :aria-pressed="activeFilter === 'pinned'"
        :class="{ 'is-active': activeFilter === 'pinned' }"
        @click="$emit('update:activeFilter', 'pinned')"
      >
        Pinned
      </button>
      <button
        v-for="course in coursesWithNotes"
        :key="course.id"
        type="button"
        :aria-pressed="activeFilter === `course:${course.id}`"
        :class="{ 'is-active': activeFilter === `course:${course.id}` }"
        @click="$emit('update:activeFilter', `course:${course.id}`)"
      >
        <CourseIcon :emoji="course.emoji" :size="14" />
        {{ course.title }}
      </button>
    </div>

    <label class="notes-sort">
      <span>Sort by</span>
      <select :value="sortOrder" class="ui-field" aria-label="Sort notes" @change="changeSort">
        <option value="recent">Recently edited</option>
        <option value="newest">Newest</option>
        <option value="title">Title A–Z</option>
      </select>
    </label>

    <TransitionGroup
      v-if="visibleNotes.length"
      name="note-list"
      tag="ul"
      class="notes-list-items"
      role="list"
      aria-label="Your notes"
    >
      <NoteListItem
        v-for="note in visibleNotes"
        :key="note.id"
        :data-note-id="note.id"
        :note="note"
        :course="courseFor(note)"
        :selected="selectedId === note.id"
        :search-query="searchQuery"
        @select="$emit('select', note)"
        @toggle-pin="$emit('toggle-pin', note)"
        @delete="$emit('delete', note)"
      />
    </TransitionGroup>

    <div v-else class="notes-list-empty">
      <AppEmptyState
        v-if="allNotes.length === 0"
        title="No notes yet"
        description="A clear space for class notes, ideas, and useful reminders."
      >
        <template #icon
          ><span class="notes-empty-illustration" aria-hidden="true">📝</span></template
        >
        <template #action>
          <AppButton @click="$emit('new-note')">Write your first note</AppButton>
        </template>
      </AppEmptyState>
      <AppEmptyState
        v-else-if="courseFilter"
        title="No notes for this course yet"
        description="Start a note and it will be linked to this course."
      >
        <template #action>
          <AppButton @click="$emit('new-note', courseFilter.id)">
            New note for {{ courseFilter.title }}
          </AppButton>
        </template>
      </AppEmptyState>
      <AppEmptyState
        v-else
        title="No matching notes"
        description="Try a different search or filter."
      >
        <template #action>
          <AppButton variant="secondary" @click="$emit('clear-filters')"> Clear search </AppButton>
        </template>
      </AppEmptyState>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { Plus } from '@lucide/vue'
import CourseIcon from '@/components/courses/CourseIcon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import SearchField from '@/components/ui/SearchField.vue'
import NoteListItem from '@/components/notes/NoteListItem.vue'
import type { NotesFilter, NotesSort } from '@/composables/useNotes'
import type { Course, Note } from '@/services/localData'

const props = defineProps<{
  allNotes: Note[]
  visibleNotes: Note[]
  courses: Course[]
  selectedId: number | null
  searchQuery: string
  activeFilter: NotesFilter
  sortOrder: NotesSort
}>()
const emit = defineEmits<{
  'new-note': [courseId?: number]
  select: [note: Note]
  'toggle-pin': [note: Note]
  delete: [note: Note]
  'update:searchQuery': [value: string]
  'update:activeFilter': [value: NotesFilter]
  'update:sortOrder': [value: NotesSort]
  'clear-filters': []
}>()

const searchField = ref<InstanceType<typeof SearchField> | null>(null)
const rootElement = ref<HTMLElement | null>(null)
const searchModel = computed({
  get: () => props.searchQuery,
  set: (value: string) => emit('update:searchQuery', value),
})
const coursesWithNotes = computed(() => {
  const ids = new Set(props.allNotes.map((note) => note.courseId).filter(Boolean))
  return props.courses.filter((course) => ids.has(course.id))
})
const courseFilter = computed(() => {
  if (!props.activeFilter.startsWith('course:')) return null
  const courseId = Number(props.activeFilter.slice('course:'.length))
  return props.courses.find((course) => course.id === courseId) ?? null
})

function courseFor(note: Note) {
  return props.courses.find((course) => course.id === note.courseId) ?? null
}

function focusSearch() {
  const root = searchField.value?.$el as HTMLElement | undefined
  root?.querySelector<HTMLInputElement>('input')?.focus()
}

watch(
  () => props.selectedId,
  async (id) => {
    if (id === null || !rootElement.value?.contains(document.activeElement)) return
    await nextTick()
    rootElement.value
      ?.querySelector<HTMLButtonElement>(`[data-note-id="${id}"] .note-list-item__select`)
      ?.focus()
  },
)

function changeSort(event: Event) {
  emit('update:sortOrder', (event.target as HTMLSelectElement).value as NotesSort)
}

defineExpose({ focusSearch })
</script>
