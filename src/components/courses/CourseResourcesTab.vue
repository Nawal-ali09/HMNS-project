<template>
  <section class="course-tab-content" aria-labelledby="course-resources-heading">
    <div class="course-tab-heading">
      <div>
        <h3 id="course-resources-heading">PDF resources</h3>
        <p>{{ resources.length }} linked {{ resources.length === 1 ? 'file' : 'files' }}</p>
      </div>
      <RouterLink class="ui-button ui-button--primary" :to="uploadLink">Upload PDF</RouterLink>
    </div>
    <div v-if="resources.length" class="course-linked-list">
      <article v-for="resource in resources" :key="resource.id" class="course-resource-row">
        <strong>{{ resource.name }}</strong>
        <div>
          <RouterLink :to="{ path: '/resources', query: { file: String(resource.id) } }"
            >View</RouterLink
          >
          <a :href="resource.url" :download="resource.name">Download</a>
        </div>
      </article>
    </div>
    <AppEmptyState
      v-else
      title="No PDFs yet"
      description="Upload class readings or reference documents for this course."
    >
      <template #action
        ><RouterLink class="ui-button ui-button--primary" :to="uploadLink"
          >Upload a PDF</RouterLink
        ></template
      >
    </AppEmptyState>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import type { Course, Resource } from '@/services/localData'

const props = defineProps<{ course: Course; resources: Resource[] }>()
const uploadLink = computed(() => ({
  path: '/resources',
  query: { upload: '1', course: String(props.course.id) },
}))
</script>
