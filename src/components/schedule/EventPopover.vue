<template>
  <AppModal :open="open" :title="item?.title ?? 'Schedule item'" @close="emit('close')">
    <div v-if="item" class="event-popover">
      <StatusBadge
        :tone="item.kind === 'class' ? 'info' : item.kind === 'deadline' ? 'warning' : 'accent'"
      >
        {{
          item.kind === 'class'
            ? 'Class'
            : item.kind === 'deadline'
              ? 'Assignment deadline'
              : item.event?.personal
                ? 'Personal'
                : 'Event'
        }}
      </StatusBadge>
      <p>
        {{
          item.start.toLocaleDateString(undefined, {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })
        }}
      </p>
      <p v-if="item.kind !== 'deadline'">
        {{ formatTime(item.start) }} – {{ formatTime(item.end) }}
      </p>
      <StatusBadge
        v-if="item.course"
        :label="item.course.title"
        :tone="courseTone(item.course.color)"
      />
      <p v-if="item.event?.location"><strong>Location:</strong> {{ item.event.location }}</p>
      <p v-if="item.event?.notes || item.event?.content">
        {{ item.event.notes || item.event.content }}
      </p>
      <RouterLink
        v-if="item.kind === 'class' && item.course"
        :to="{ path: '/courses', query: { course: String(item.course.id) } }"
        @click="emit('close')"
        >Go to course</RouterLink
      >
      <RouterLink
        v-if="item.kind === 'deadline' && item.assignment"
        :to="{ path: '/assignments', query: { assignment: String(item.assignment.id) } }"
        @click="emit('close')"
        >Open assignment</RouterLink
      >
    </div>
    <template v-if="item?.kind === 'event'" #footer>
      <AppButton variant="danger" @click="emit('delete')"><Trash2 :size="16" /> Delete</AppButton>
      <AppButton variant="secondary" @click="emit('edit')"><Pencil :size="16" /> Edit</AppButton>
    </template>
  </AppModal>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { Pencil, Trash2 } from '@lucide/vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppModal from '@/components/ui/AppModal.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import type { CourseColor } from '@/services/localData'
import type { ScheduleItem } from '@/composables/useSchedule'

defineProps<{ open: boolean; item: ScheduleItem | null }>()
const emit = defineEmits<{ close: []; edit: []; delete: [] }>()
function formatTime(date: Date) {
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}
function courseTone(
  color?: CourseColor,
): 'accent' | 'info' | 'success' | 'warning' | 'danger' | 'neutral' {
  return color === 'warm' || color === 'blue' ? 'accent' : (color ?? 'accent')
}
</script>

<style scoped>
.event-popover {
  display: grid;
  justify-items: start;
  gap: var(--space-3);
  color: var(--color-text-secondary);
}
.event-popover p {
  margin: 0;
  white-space: pre-wrap;
}
.event-popover :deep(a) {
  color: var(--color-accent);
  font-weight: 600;
}
</style>
