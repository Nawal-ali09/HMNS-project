<template>
  <aside class="course-list-pane" aria-label="Course list">
    <div class="course-list-pane__header">
      <div>
        <h2>Courses</h2>
        <span>{{ courses.length }} {{ courses.length === 1 ? 'course' : 'courses' }}</span>
      </div>
      <AppButton aria-label="Add course" @click="$emit('add')">
        <Plus :size="16" aria-hidden="true" />
        Add
      </AppButton>
    </div>
    <SearchField
      v-model="searchModel"
      class="course-list-search"
      placeholder="Search courses"
      label="Search courses"
    />
    <div class="course-list-filters" role="group" aria-label="Filter courses">
      <button
        v-for="filter in filters"
        :key="filter.value"
        type="button"
        :aria-pressed="statusFilter === filter.value"
        :class="{ 'is-active': statusFilter === filter.value }"
        @click="$emit('update:statusFilter', filter.value)"
      >
        {{ filter.label }}
      </button>
    </div>
    <div ref="listElement" class="course-list-items" role="list" aria-label="Courses">
      <div v-for="course in courses" :key="course.id" role="listitem">
        <CourseListItem
          :course="course"
          :selected="selectedId === course.id"
          @select="emit('select', course)"
        />
      </div>
      <p v-if="!courses.length && totalCourses" class="course-list-empty">
        No courses match these filters.
      </p>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { Plus } from '@lucide/vue'
import AppButton from '@/components/ui/AppButton.vue'
import SearchField from '@/components/ui/SearchField.vue'
import CourseListItem from '@/components/courses/CourseListItem.vue'
import type { Course, CourseStatus } from '@/services/localData'

const props = defineProps<{
  courses: Course[]
  selectedId: number | null
  searchQuery: string
  statusFilter: 'all' | CourseStatus
  totalCourses: number
}>()
const emit = defineEmits<{
  add: []
  select: [course: Course]
  'update:searchQuery': [value: string]
  'update:statusFilter': [value: 'all' | CourseStatus]
}>()

const filters = [
  { value: 'all' as const, label: 'All' },
  { value: 'active' as const, label: 'Active' },
  { value: 'completed' as const, label: 'Completed' },
  { value: 'archived' as const, label: 'Archived' },
]
const listElement = ref<HTMLElement | null>(null)
const searchModel = computed({
  get: () => props.searchQuery,
  set: (value: string) => emitSearch(value),
})

function emitSearch(value: string) {
  emit('update:searchQuery', value)
}

function focusSearch() {
  listElement.value
    ?.closest('.course-list-pane')
    ?.querySelector<HTMLInputElement>('.course-list-search input')
    ?.focus()
}

watch(
  () => props.selectedId,
  async (id) => {
    if (id === null || !listElement.value?.contains(document.activeElement)) return
    await nextTick()
    listElement.value?.querySelector<HTMLButtonElement>(`[data-course-id="${id}"]`)?.focus()
  },
)

defineExpose({ focusSearch })
</script>
