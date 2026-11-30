<template>
  <button
    type="button"
    :data-course-id="course.id"
    class="course-list-item"
    :class="{ 'is-selected': selected, 'is-archived': course.status === 'archived' }"
    :aria-current="selected ? 'true' : undefined"
    :aria-label="`${course.title}, ${course.instructor}, ${course.status}`"
    @click="$emit('select', course)"
  >
    <span class="course-list-item__emoji" :class="`course-color--${course.color || 'accent'}`">
      {{ course.emoji || course.title.trim().charAt(0).toUpperCase() || '📚' }}
    </span>
    <span class="course-list-item__copy">
      <strong>{{ course.title }}</strong>
      <small>{{ course.instructor }}</small>
    </span>
    <StatusBadge :tone="course.status === 'completed' ? 'success' : 'neutral'">
      {{ course.status }}
    </StatusBadge>
  </button>
</template>

<script setup lang="ts">
import StatusBadge from '@/components/ui/StatusBadge.vue'
import type { Course } from '@/services/localData'

defineProps<{ course: Course; selected: boolean }>()
defineEmits<{ select: [course: Course] }>()
</script>
