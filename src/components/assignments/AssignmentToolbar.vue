<template>
  <section class="assignment-toolbar" aria-label="Filter assignments">
    <SearchField
      class="assignment-toolbar__search"
      :model-value="search"
      placeholder="Search title or course"
      label="Search assignments"
      @update:model-value="emit('update:search', String($event ?? ''))"
    />
    <div class="assignment-toolbar__statuses" role="group" aria-label="Filter by status">
      <button
        v-for="status in statuses"
        :key="status.value"
        type="button"
        :aria-pressed="statusFilter === status.value"
        @click="emit('update:statusFilter', status.value)"
      >
        {{ status.label }}
      </button>
    </div>
    <label class="assignment-toolbar__field assignment-toolbar__field--course">
      <span>Course</span>
      <select
        class="ui-field"
        :value="courseFilter"
        @change="emit('update:courseFilter', ($event.target as HTMLSelectElement).value)"
      >
        <option value="all">All courses</option>
        <option v-for="course in courses" :key="course.title" :value="course.title">
          {{ course.title }}
        </option>
      </select>
    </label>
    <label class="assignment-toolbar__field assignment-toolbar__field--priority">
      <span>Priority</span>
      <select
        class="ui-field"
        :value="priorityFilter"
        @change="
          emit(
            'update:priorityFilter',
            ($event.target as HTMLSelectElement).value as AssignmentPriority | 'all',
          )
        "
      >
        <option value="all">Any priority</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
    </label>
    <label class="assignment-toolbar__field assignment-toolbar__field--sort">
      <span>Sort by</span>
      <select
        class="ui-field"
        :value="sort"
        @change="emit('update:sort', ($event.target as HTMLSelectElement).value as AssignmentSort)"
      >
        <option value="due">Due date</option>
        <option value="priority">Priority</option>
        <option value="course">Course</option>
        <option value="recent">Recently added</option>
      </select>
    </label>
  </section>
</template>

<script setup lang="ts">
import SearchField from '@/components/ui/SearchField.vue'
import type {
  AssignmentPriority,
  AssignmentSort,
  AssignmentStatus,
} from '@/composables/useAssignments'
import type { Course } from '@/services/localData'

defineProps<{
  search: string
  statusFilter: AssignmentStatus | 'all'
  courseFilter: string
  priorityFilter: AssignmentPriority | 'all'
  sort: AssignmentSort
  courses: Course[]
}>()
const emit = defineEmits<{
  'update:search': [value: string]
  'update:statusFilter': [value: AssignmentStatus | 'all']
  'update:courseFilter': [value: string]
  'update:priorityFilter': [value: AssignmentPriority | 'all']
  'update:sort': [value: AssignmentSort]
}>()
const statuses = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Submitted', value: 'submitted' },
  { label: 'Graded', value: 'graded' },
] as const
</script>

<style scoped>
.assignment-toolbar {
  display: grid;
  grid-template-columns:
    minmax(14rem, 1.35fr) minmax(17rem, 1.35fr) minmax(11rem, 1fr) minmax(8rem, 0.75fr)
    minmax(8rem, 0.8fr);
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
}
.assignment-toolbar__search {
  min-width: 0;
}
.assignment-toolbar__statuses {
  display: flex;
  flex-wrap: wrap;
  min-width: 0;
  gap: var(--space-2);
}
.assignment-toolbar__statuses button {
  min-height: 2.5rem;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  color: var(--color-text-secondary);
  font: inherit;
  cursor: pointer;
}
.assignment-toolbar__statuses button[aria-pressed='true'] {
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
.assignment-toolbar__field {
  display: grid;
  gap: var(--space-1);
  color: var(--color-text-secondary);
  font-size: var(--text-small);
  font-weight: 600;
}
@media (max-width: 80rem) {
  .assignment-toolbar {
    grid-template-columns: minmax(0, 1.4fr) repeat(3, minmax(0, 1fr));
  }
  .assignment-toolbar__search {
    grid-column: span 2;
  }
  .assignment-toolbar__statuses {
    grid-column: span 2;
  }
}
@media (max-width: 63.99rem) {
  .assignment-toolbar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .assignment-toolbar__search,
  .assignment-toolbar__statuses,
  .assignment-toolbar__field--course {
    grid-column: 1 / -1;
  }
}
@media (max-width: 48rem) {
  .assignment-toolbar {
    grid-template-columns: 1fr;
  }
  .assignment-toolbar__statuses {
    grid-column: auto;
  }
}
</style>
