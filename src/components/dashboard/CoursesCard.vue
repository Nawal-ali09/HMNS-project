<template>
  <AppCard class="dashboard-card" aria-labelledby="dashboard-courses-title">
    <header class="dashboard-card__header">
      <div>
        <h2 id="dashboard-courses-title">Your courses</h2>
        <p>Active classes and instructors.</p>
      </div>
      <RouterLink class="dashboard-card__link" to="/courses"
        >View all courses <ArrowRight :size="15"
      /></RouterLink>
    </header>
    <div v-if="courses.length" class="dashboard-course-grid">
      <RouterLink
        v-for="course in courses"
        :key="course.id"
        class="dashboard-course-chip"
        :class="`course-color--${course.color || 'accent'}`"
        :to="{ path: '/courses', query: { course: String(course.id) } }"
      >
        <span class="dashboard-course-chip__icon">
          <CourseIcon :emoji="course.emoji" />
        </span>
        <span
          ><strong>{{ course.title }}</strong
          ><small>{{ course.instructor || 'Instructor not set' }}</small></span
        >
        <ArrowRight :size="15" aria-hidden="true" />
      </RouterLink>
    </div>
    <AppEmptyState
      v-else
      title="No courses yet"
      description="Add a course to keep your classes together."
    >
      <template #icon><BookOpen :size="22" /></template>
      <template #action
        ><RouterLink
          class="ui-button ui-button--secondary"
          :to="{ path: '/courses', query: { create: '1' } }"
          >Add a course</RouterLink
        ></template
      >
    </AppEmptyState>
  </AppCard>
</template>

<script setup lang="ts">
import { ArrowRight, BookOpen } from '@lucide/vue'
import CourseIcon from '@/components/courses/CourseIcon.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import type { Course } from '@/services/localData'

defineProps<{ courses: Course[] }>()
</script>
