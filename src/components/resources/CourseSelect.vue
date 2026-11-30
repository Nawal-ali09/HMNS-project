<template>
  <AppField :for-id="props.id" :label="props.label">
    <select :id="props.id" class="ui-field" :value="props.modelValue ?? ''" @change="update">
      <option value="">No course</option>
      <option v-for="course in props.courses" :key="course.id" :value="course.id">
        {{ course.title }}
      </option>
    </select>
  </AppField>
</template>

<script setup lang="ts">
import AppField from '@/components/ui/AppField.vue'
import type { Course } from '@/services/localData'

const props = withDefaults(
  defineProps<{ courses: Course[]; modelValue: number | null; label?: string; id?: string }>(),
  { label: 'Course', id: 'resource-course-select' },
)
const emit = defineEmits<{ 'update:modelValue': [value: number | null] }>()

function update(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  emit('update:modelValue', value ? Number(value) : null)
}
</script>
