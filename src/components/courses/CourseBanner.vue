<template>
  <header class="course-banner" :class="`course-color--${course.color || 'accent'}`">
    <span class="course-banner__emoji" aria-hidden="true">{{ course.emoji || '📚' }}</span>
    <div class="course-banner__copy">
      <span class="course-banner__eyebrow">{{ course.category }}</span>
      <h2>{{ course.title }}</h2>
      <p>{{ course.instructor }}</p>
      <div class="course-banner__badges">
        <StatusBadge :tone="course.status === 'completed' ? 'success' : 'accent'">
          {{ course.status }}
        </StatusBadge>
        <StatusBadge tone="neutral">{{ course.category }}</StatusBadge>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import StatusBadge from '@/components/ui/StatusBadge.vue'
import type { Course } from '@/services/localData'

defineProps<{ course: Course }>()
</script>
