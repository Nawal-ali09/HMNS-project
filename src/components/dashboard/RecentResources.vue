<template>
  <AppCard class="dashboard-card" aria-labelledby="dashboard-resources-title">
    <header class="dashboard-card__header">
      <div>
        <h2 id="dashboard-resources-title">Recent resources</h2>
        <p>Your latest PDFs.</p>
      </div>
      <RouterLink class="dashboard-card__link" to="/resources"
        >View all resources <ArrowRight :size="15"
      /></RouterLink>
    </header>
    <div v-if="resources.length" class="dashboard-recent-list">
      <RouterLink
        v-for="resource in resources"
        :key="resource.id"
        class="dashboard-recent-row"
        :to="{ path: '/resources', query: { file: String(resource.id) } }"
      >
        <span class="dashboard-recent-row__icon dashboard-recent-row__icon--pdf"
          ><FileText :size="17"
        /></span>
        <span class="dashboard-recent-row__copy">
          <strong>{{ resource.name }}</strong>
          <small class="dashboard-resource-meta">
            <StatusBadge v-if="courseFor(resource)" tone="info">
              <CourseIcon :emoji="courseFor(resource)?.emoji" :size="14" />
              {{ courseFor(resource)?.title }}
            </StatusBadge>
            <span v-else>Unassigned</span>
            · {{ formatSize(resource.size ?? 0) }}
          </small>
        </span>
        <ArrowRight :size="15" aria-hidden="true" />
      </RouterLink>
    </div>
    <AppEmptyState
      v-else
      title="No resources yet"
      description="Your PDFs will be ready to find here."
    >
      <template #icon><FolderOpen :size="22" /></template>
      <template #action
        ><RouterLink
          class="ui-button ui-button--secondary"
          :to="{ path: '/resources', query: { upload: '1' } }"
          >Upload a PDF</RouterLink
        ></template
      >
    </AppEmptyState>
  </AppCard>
</template>

<script setup lang="ts">
import { ArrowRight, FileText, FolderOpen } from '@lucide/vue'
import CourseIcon from '@/components/courses/CourseIcon.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import type { Course, Resource } from '@/services/localData'

const props = defineProps<{ resources: Resource[]; courses: Course[] }>()
function courseFor(resource: Resource) {
  return props.courses.find((course) => course.id === resource.courseId)
}
function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
</script>
