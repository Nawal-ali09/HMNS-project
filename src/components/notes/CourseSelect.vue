<template>
  <label class="note-course-select">
    <span>Course</span>
    <select
      class="ui-field"
      :value="modelValue ?? ''"
      aria-label="Link note to a course"
      @change="changeCourse"
    >
      <option value="">None</option>
      <option v-for="course in courses" :key="course.id" :value="course.id">
        {{ course.title }}
      </option>
    </select>
  </label>
</template>

<script setup lang="ts">
import type { Course } from '@/services/localData'

defineProps<{
  modelValue: number | null
  courses: Course[]
}>()
const emit = defineEmits<{ 'update:modelValue': [courseId: number | null] }>()

function changeCourse(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  emit('update:modelValue', value ? Number(value) : null)
}
</script>
