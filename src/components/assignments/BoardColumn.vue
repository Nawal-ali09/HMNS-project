<template>
  <section
    class="assignment-board-column"
    :class="{ 'is-active': active }"
    :data-board-status="status"
    :aria-labelledby="`board-${status}`"
    @dragover.prevent
    @drop.prevent="dropOnColumn"
  >
    <header>
      <h2 :id="`board-${status}`">{{ label }}</h2>
      <span>{{ assignments.length }}</span>
    </header>
    <div class="assignment-board-column__cards">
      <div
        v-for="assignment in assignments"
        :key="assignment.id"
        @dragover.prevent
        @drop.stop.prevent="dropOnCard(assignment, $event)"
      >
        <AssignmentCard
          :assignment="assignment"
          :courses="courses"
          :query="query"
          :all-assignments="allAssignments"
          @open="emit('open', assignment)"
          @drag-start="startDrag(assignment, $event)"
          @key-move="emit('keyMove', assignment, $event)"
        />
      </div>
      <p v-if="!assignments.length" class="assignment-board-column__empty">Drop assignments here</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import AssignmentCard from '@/components/assignments/AssignmentCard.vue'
import type { Assignment, Course } from '@/services/localData'
import type { AssignmentStatus } from '@/composables/useAssignments'

const props = defineProps<{
  status: AssignmentStatus
  label: string
  assignments: Assignment[]
  allAssignments: Assignment[]
  courses: Course[]
  query: string
  active: boolean
}>()
const emit = defineEmits<{
  open: [assignment: Assignment]
  move: [payload: { assignment: Assignment; status: AssignmentStatus; beforeId?: number }]
  keyMove: [assignment: Assignment, key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown']
}>()
function startDrag(assignment: Assignment, event: DragEvent) {
  event.dataTransfer?.setData('text/plain', String(assignment.id))
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
}

function draggedAssignment(event: DragEvent) {
  const id = Number(event.dataTransfer?.getData('text/plain'))
  return props.allAssignments.find((assignment) => assignment.id === id)
}

function dropOnColumn(event: DragEvent) {
  const assignment = draggedAssignment(event)
  if (assignment) emit('move', { assignment, status: props.status })
}

function dropOnCard(target: Assignment, event: DragEvent) {
  const assignment = draggedAssignment(event)
  if (assignment && assignment.id !== target.id)
    emit('move', { assignment, status: props.status, beforeId: target.id })
}
</script>

<style scoped>
.assignment-board-column {
  display: flex;
  min-width: 0;
  flex-direction: column;
  min-height: 27rem;
  max-height: min(68vh, 52rem);
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface-hover);
}
.assignment-board-column > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-3);
  border-bottom: 1px solid var(--color-border);
}
.assignment-board-column h2 {
  margin: 0;
  color: var(--color-text);
  font-size: var(--text-h3);
}
.assignment-board-column > header span {
  display: grid;
  min-width: 1.75rem;
  height: 1.75rem;
  place-items: center;
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  color: var(--color-text-secondary);
  font-size: var(--text-small);
}
.assignment-board-column__cards {
  display: grid;
  align-content: start;
  gap: var(--space-2);
  min-height: 0;
  overflow: auto;
  padding: var(--space-2);
}
.assignment-board-column__empty {
  margin: 0;
  padding: var(--space-6) var(--space-2);
  color: var(--color-text-muted);
  font-size: var(--text-small);
  text-align: center;
}
@media (max-width: 48rem) {
  .assignment-board-column {
    display: flex;
    flex: 0 0 100%;
    min-height: 22rem;
    max-height: none;
    scroll-snap-align: start;
  }
}
</style>
