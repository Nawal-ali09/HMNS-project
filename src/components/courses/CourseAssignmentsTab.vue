<template>
  <section class="course-tab-content" aria-labelledby="course-assignments-heading">
    <div class="course-tab-heading">
      <div>
        <h3 id="course-assignments-heading">Assignments</h3>
        <p>
          {{ assignments.length }} linked
          {{ assignments.length === 1 ? 'assignment' : 'assignments' }}
        </p>
      </div>
      <RouterLink class="ui-button ui-button--primary" :to="addLink">Add assignment</RouterLink>
    </div>
    <p v-if="error" class="courses-error" role="alert">{{ error }}</p>
    <div v-if="assignments.length" class="course-linked-list">
      <article v-for="assignment in assignments" :key="assignment.id" class="course-assignment-row">
        <div>
          <RouterLink
            :to="{ path: '/assignments', query: { assignment: String(assignment.id) } }"
            class="course-assignment-row__link"
          >
            <strong>{{ assignment.title }}</strong>
          </RouterLink>
          <span :class="{ 'is-overdue': isOverdue(assignment) }">
            Due {{ formatDate(assignment.dueDate) }}
            <template v-if="isOverdue(assignment)"> · overdue</template>
          </span>
        </div>
        <div class="course-assignment-row__actions">
          <StatusBadge :tone="statusTone(assignment)">{{ assignment.status }}</StatusBadge>
          <AppButton
            variant="secondary"
            :aria-label="`Change status for ${assignment.title}`"
            @click="toggleStatus(assignment)"
          >
            {{ assignment.status.toLowerCase() === 'pending' ? 'Mark submitted' : 'Mark pending' }}
          </AppButton>
        </div>
      </article>
    </div>
    <AppEmptyState
      v-else
      title="No assignments yet"
      description="Add an assignment to keep this course's deadlines close at hand."
    >
      <template #action
        ><RouterLink class="ui-button ui-button--primary" :to="addLink"
          >Add assignment</RouterLink
        ></template
      >
    </AppEmptyState>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import AppButton from '@/components/ui/AppButton.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import { localData, type Assignment, type Course } from '@/services/localData'

const props = defineProps<{ course: Course; assignments: Assignment[] }>()
const emit = defineEmits<{ changed: [] }>()
const error = ref('')
const addLink = computed(() => ({
  path: '/assignments',
  query: { create: '1', course: String(props.course.id) },
}))

function isOverdue(assignment: Assignment) {
  if (assignment.status.toLowerCase() !== 'pending' || !assignment.dueDate) return false
  const due = new Date(`${assignment.dueDate.split('T')[0]}T23:59:59`)
  return Number.isFinite(due.getTime()) && due.getTime() < Date.now()
}

function formatDate(value: string) {
  const date = new Date(`${value.split('T')[0]}T00:00:00`)
  return Number.isFinite(date.getTime())
    ? date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Date not set'
}

function statusTone(assignment: Assignment): 'accent' | 'success' | 'warning' | 'neutral' {
  const normalized = assignment.status.toLowerCase()
  if (normalized === 'graded') return 'success'
  if (normalized === 'pending') return isOverdue(assignment) ? 'warning' : 'accent'
  return 'neutral'
}

function toggleStatus(assignment: Assignment) {
  error.value = ''
  try {
    const status = assignment.status.toLowerCase() === 'pending' ? 'Submitted' : 'Pending'
    const updated = localData.assignments.update(assignment.id, {
      ...assignment,
      status,
      completedAt:
        status === 'Submitted' ? (assignment.completedAt ?? new Date().toISOString()) : undefined,
      grade: undefined,
    })
    if (!updated) throw new Error('This assignment is no longer available.')
    emit('changed')
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Could not update the assignment.'
    console.error('Failed to update course assignment:', cause)
  }
}
</script>

<style scoped>
.course-assignment-row__link {
  color: inherit;
  text-decoration: none;
}
.course-assignment-row__link:hover {
  color: var(--color-accent);
}
</style>
