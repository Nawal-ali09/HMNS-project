<template>
  <section class="assignment-board" aria-label="Assignments board">
    <div class="assignment-board__tabs" role="tablist" aria-label="Board status columns">
      <button
        v-for="column in columns"
        :key="column.status"
        type="button"
        role="tab"
        :aria-selected="activeStatus === column.status"
        @click="activeStatus = column.status"
      >
        {{ column.label }} <span>{{ byStatus[column.status].length }}</span>
      </button>
    </div>
    <div
      ref="columnsContainer"
      class="assignment-board__columns"
      @scroll.passive="updateActiveFromScroll"
    >
      <BoardColumn
        v-for="column in columns"
        :key="column.status"
        :status="column.status"
        :label="column.label"
        :assignments="byStatus[column.status]"
        :all-assignments="assignments"
        :courses="courses"
        :query="query"
        :active="activeStatus === column.status"
        @open="emit('open', $event)"
        @move="emit('move', $event)"
        @key-move="onKeyMove"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import BoardColumn from '@/components/assignments/BoardColumn.vue'
import { normalizeAssignmentStatus, type AssignmentStatus } from '@/composables/useAssignments'
import type { Assignment, Course } from '@/services/localData'

const props = defineProps<{ assignments: Assignment[]; courses: Course[]; query: string }>()
const emit = defineEmits<{
  open: [assignment: Assignment]
  move: [payload: { assignment: Assignment; status: AssignmentStatus; beforeId?: number }]
  keyMove: [assignment: Assignment, key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown']
}>()
const columns: { status: AssignmentStatus; label: string }[] = [
  { status: 'pending', label: 'Pending' },
  { status: 'submitted', label: 'Submitted' },
  { status: 'graded', label: 'Graded' },
]
const activeStatus = ref<AssignmentStatus>('pending')
const columnsContainer = ref<HTMLElement | null>(null)
const byStatus = computed(
  () =>
    Object.fromEntries(
      columns.map(({ status }) => [
        status,
        props.assignments
          .filter((assignment) => normalizeAssignmentStatus(assignment.status) === status)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
      ]),
    ) as Record<AssignmentStatus, Assignment[]>,
)
watch(
  () => props.assignments,
  () => {
    if (!byStatus.value[activeStatus.value].length) {
      activeStatus.value =
        columns.find(({ status }) => byStatus.value[status].length > 0)?.status ?? 'pending'
    }
  },
)
watch(activeStatus, async (status) => {
  await nextTick()
  const column = columnsContainer.value?.querySelector<HTMLElement>(
    `[data-board-status="${status}"]`,
  )
  const container = columnsContainer.value
  if (!column || !container || window.innerWidth > 768) return
  container.scrollTo({
    left: column.offsetLeft,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  })
})
function onKeyMove(
  assignment: Assignment,
  key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown',
) {
  emit('keyMove', assignment, key)
}
function updateActiveFromScroll() {
  const container = columnsContainer.value
  if (!container || window.innerWidth > 768) return
  const index = Math.round(container.scrollLeft / container.clientWidth)
  activeStatus.value = columns[Math.min(columns.length - 1, Math.max(0, index))].status
}
</script>

<style scoped>
.assignment-board {
  display: grid;
  gap: var(--space-3);
}
.assignment-board__columns {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: start;
  gap: var(--space-3);
  min-width: 0;
  scroll-behavior: smooth;
}
.assignment-board__tabs {
  display: none;
  gap: var(--space-2);
  overflow-x: auto;
}
.assignment-board__tabs button {
  flex: 1 0 auto;
  min-height: 2.75rem;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  color: var(--color-text-secondary);
  font: inherit;
}
.assignment-board__tabs button[aria-selected='true'] {
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
.assignment-board__tabs span {
  margin-left: var(--space-1);
  font-size: var(--text-small);
}
@media (max-width: 48rem) {
  .assignment-board__columns {
    display: flex;
    gap: var(--space-2);
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: thin;
  }
  .assignment-board__tabs {
    display: flex;
  }
}
@media (prefers-reduced-motion: reduce) {
  .assignment-board__columns {
    scroll-behavior: auto;
  }
}
</style>
