<template>
  <article
    class="assignment-row"
    :class="{ 'assignment-row--overdue': urgency === 'overdue' }"
    tabindex="0"
    role="group"
    :aria-label="assignmentAriaLabel(assignment)"
    @click="emit('open')"
    @keydown="handleKeydown"
  >
    <button
      class="assignment-row__check"
      type="button"
      :class="{ 'is-checked': status !== 'pending' }"
      :aria-label="
        status === 'pending'
          ? `Mark ${assignment.title} submitted`
          : `Mark ${assignment.title} pending`
      "
      @click.stop="emit('toggle')"
    >
      <Check v-if="status !== 'pending'" :size="15" aria-hidden="true" />
    </button>
    <div class="assignment-row__main">
      <button class="assignment-row__title" type="button" @click.stop="emit('open')">
        <template v-for="(segment, index) in titleSegments" :key="index">
          <mark v-if="segment.match">{{ segment.text }}</mark>
          <template v-else>{{ segment.text }}</template>
        </template>
      </button>
      <div class="assignment-row__meta">
        <StatusBadge :tone="courseTone" :label="assignment.course">
          <CourseIcon :emoji="course?.emoji" :size="14" />
          <template v-for="(segment, index) in courseSegments" :key="index">
            <mark v-if="segment.match">{{ segment.text }}</mark>
            <template v-else>{{ segment.text }}</template>
          </template>
        </StatusBadge>
        <DueChip :assignment="assignment" />
        <PriorityDot :priority="assignment.priority" />
        <span v-if="checklistTotal" class="assignment-row__checklist">
          <ListChecks :size="15" aria-hidden="true" /> {{ checklistDone }}/{{ checklistTotal }}
        </span>
      </div>
    </div>
    <div class="assignment-row__actions">
      <AppButton variant="ghost" :aria-label="`Edit ${assignment.title}`" @click.stop="emit('edit')"
        >Edit</AppButton
      >
      <AppButton
        variant="ghost"
        :aria-label="`Delete ${assignment.title}`"
        @click.stop="emit('delete')"
        >Delete</AppButton
      >
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Check, ListChecks } from '@lucide/vue'
import CourseIcon from '@/components/courses/CourseIcon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import DueChip from '@/components/assignments/DueChip.vue'
import PriorityDot from '@/components/assignments/PriorityDot.vue'
import {
  assignmentAriaLabel,
  assignmentUrgencyGroup,
  normalizeAssignmentStatus,
} from '@/composables/useAssignments'
import type { Assignment, Course } from '@/services/localData'

const props = defineProps<{ assignment: Assignment; courses: Course[]; query: string }>()
const emit = defineEmits<{ open: []; toggle: []; edit: []; delete: [] }>()
const course = computed(() =>
  props.courses.find(
    (item) => item.title.toLocaleLowerCase() === props.assignment.course.toLocaleLowerCase(),
  ),
)
const status = computed(() => normalizeAssignmentStatus(props.assignment.status))
const urgency = computed(() => assignmentUrgencyGroup(props.assignment))
const courseTone = computed(() => {
  const tone = course.value?.color
  return tone === 'info' ||
    tone === 'success' ||
    tone === 'warning' ||
    tone === 'danger' ||
    tone === 'neutral'
    ? tone
    : 'accent'
})
const checklistTotal = computed(() => props.assignment.checklist?.length ?? 0)
const checklistDone = computed(
  () => props.assignment.checklist?.filter((item) => item.done).length ?? 0,
)

function segments(value: string) {
  const query = props.query.trim()
  const index = query ? value.toLocaleLowerCase().indexOf(query.toLocaleLowerCase()) : -1
  if (index < 0) return [{ text: value, match: false }]
  return [
    { text: value.slice(0, index), match: false },
    { text: value.slice(index, index + query.length), match: true },
    { text: value.slice(index + query.length), match: false },
  ].filter((segment) => segment.text)
}
const titleSegments = computed(() => segments(props.assignment.title))
const courseSegments = computed(() => segments(props.assignment.course))

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' || event.key === ' ') {
    if (event.target === event.currentTarget) {
      event.preventDefault()
      emit('open')
    }
  } else if (event.key.toLocaleLowerCase() === 'x' && event.target === event.currentTarget) {
    event.preventDefault()
    emit('toggle')
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    const rows = [...document.querySelectorAll<HTMLElement>('.assignment-row')].filter(
      (row) => row.getClientRects().length > 0,
    )
    const index = rows.indexOf(event.currentTarget as HTMLElement)
    rows[index + (event.key === 'ArrowDown' ? 1 : -1)]?.focus()
  }
}
</script>

<style scoped>
.assignment-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  transition:
    border-color var(--duration-fast) ease,
    transform var(--duration-fast) ease,
    box-shadow var(--duration-fast) ease;
}
.assignment-row:hover,
.assignment-row:focus-within {
  border-color: var(--color-accent);
  box-shadow: var(--shadow-popover);
  transform: translateY(-1px);
}
.assignment-row:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}
.assignment-row--overdue {
  animation: overdue-pulse 900ms ease-out 1;
}
.assignment-row__check {
  display: grid;
  width: 2rem;
  height: 2rem;
  place-items: center;
  border: 2px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: transparent;
  color: white;
  cursor: pointer;
  transition:
    background var(--duration-fast) ease,
    transform var(--duration-fast) ease;
}
.assignment-row__check:hover {
  border-color: var(--color-success);
}
.assignment-row__check.is-checked {
  border-color: var(--color-success);
  background: var(--color-success);
  animation: check-pop var(--duration-fast) ease-out;
}
.assignment-row__main {
  display: grid;
  min-width: 0;
  gap: var(--space-2);
}
.assignment-row__title {
  width: fit-content;
  max-width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text);
  font: inherit;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}
.assignment-row__title:hover {
  color: var(--color-accent);
}
.assignment-row__title mark,
.assignment-row__meta mark {
  border-radius: var(--radius-control);
  background: var(--color-warning-soft);
  color: var(--color-text);
}
.assignment-row__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}
.assignment-row__meta :deep(.ui-badge) {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  max-width: 14rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.assignment-row__checklist {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--color-text-muted);
  font-size: var(--text-small);
}
.assignment-row__actions {
  display: flex;
  gap: var(--space-1);
  opacity: 0;
}
.assignment-row:hover .assignment-row__actions,
.assignment-row:focus-within .assignment-row__actions {
  opacity: 1;
}
@keyframes check-pop {
  50% {
    transform: scale(1.16);
  }
}
@keyframes overdue-pulse {
  50% {
    box-shadow: 0 0 0 3px var(--color-danger-soft);
  }
}
@media (max-width: 48rem) {
  .assignment-row {
    grid-template-columns: auto minmax(0, 1fr);
  }
  .assignment-row__actions {
    grid-column: 2;
    opacity: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .assignment-row,
  .assignment-row__check {
    transition: none;
    animation: none;
  }
  .assignment-row:hover,
  .assignment-row:focus-within {
    transform: none;
  }
}
</style>
