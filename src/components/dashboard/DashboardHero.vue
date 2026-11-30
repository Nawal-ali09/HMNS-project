<template>
  <AppPageHeader
    :title="`${greeting}, ${name}`"
    :subtitle="`${dateLabel} · ${summary}`"
    class="dashboard-hero"
  >
    <template #actions>
      <RouterLink
        class="ui-button ui-button--secondary"
        :to="{ path: '/dashboard', query: { create: '1' } }"
      >
        <Plus :size="16" aria-hidden="true" /> New task
      </RouterLink>
      <RouterLink
        class="ui-button ui-button--secondary"
        :to="{ path: '/notes', query: { create: '1' } }"
      >
        <FileText :size="16" aria-hidden="true" /> New note
      </RouterLink>
      <RouterLink
        class="ui-button ui-button--secondary"
        :to="{ path: '/assignments', query: { create: '1' } }"
      >
        <ClipboardList :size="16" aria-hidden="true" /> Add assignment
      </RouterLink>
      <RouterLink
        class="ui-button ui-button--primary"
        :to="{ path: '/resources', query: { upload: '1' } }"
      >
        <Upload :size="16" aria-hidden="true" /> Upload PDF
      </RouterLink>
    </template>
  </AppPageHeader>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ClipboardList, FileText, Plus, Upload } from '@lucide/vue'
import AppPageHeader from '@/components/ui/AppPageHeader.vue'

const props = defineProps<{ name: string; date: Date; summary: string }>()
const hour = computed(() => props.date.getHours())
const greeting = computed(() =>
  hour.value < 12 ? 'Good morning' : hour.value < 18 ? 'Good afternoon' : 'Good evening',
)
const dateLabel = computed(() =>
  props.date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }),
)
</script>
