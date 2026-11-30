<template>
  <article
    class="assignment-card"
    :class="{ 'assignment-card--overdue': assignmentUrgencyGroup(assignment) === 'overdue' }"
    tabindex="0"
    role="group"
    draggable="true"
    :aria-label="assignmentAriaLabel(assignment)"
    @click="emit('open')"
    @keydown="handleKeydown"
    @dragstart="emit('dragStart', $event)"
  >
    <button class="assignment-card__title" type="button" @click.stop="emit('open')">
      <template v-for="(segment, index) in segments" :key="index">
        <mark v-if="segment.match">{{ segment.text }}</mark>
        <template v-else>{{ segment.text }}</template>
      </template>
    </button>
    <StatusBadge v-if="assignment.course" :tone="courseTone">
      <span class="assignment-card__course">
        <CourseIcon :emoji="course?.emoji" :size="14" />
        {{ assignment.course }}
      </span>
    </StatusBadge>
    <DueChip :assignment="assignment" />
    <div class="assignment-card__footer">
      <PriorityDot :priority="assignment.priority" />
      <span v-if="checklistCount"
        ><ListChecks :size="15" /> {{ checklistDone }}/{{ checklistCount }}</span
      >
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ListChecks } from '@lucide/vue'
import CourseIcon from '@/components/courses/CourseIcon.vue'
import DueChip from '@/components/assignments/DueChip.vue'
import PriorityDot from '@/components/assignments/PriorityDot.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import { assignmentAriaLabel, assignmentUrgencyGroup } from '@/composables/useAssignments'
import type { Assignment, Course } from '@/services/localData'

const props = defineProps<{
  assignment: Assignment
  courses: Course[]
  query: string
}>()
const emit = defineEmits<{
  open: []
  dragStart: [event: DragEvent]
  keyMove: [key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown']
}>()
const course = computed(() =>
  props.courses.find(
    (item) => item.title.toLocaleLowerCase() === props.assignment.course.toLocaleLowerCase(),
  ),
)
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
const checklistCount = computed(() => props.assignment.checklist?.length ?? 0)
const checklistDone = computed(
  () => props.assignment.checklist?.filter((item) => item.done).length ?? 0,
)
const segments = computed(() => {
  const query = props.query.trim()
  const name = props.assignment.title
  const index = query ? name.toLocaleLowerCase().indexOf(query.toLocaleLowerCase()) : -1
  if (index < 0) return [{ text: name, match: false }]
  return [
    { text: name.slice(0, index), match: false },
    { text: name.slice(index, index + query.length), match: true },
    { text: name.slice(index + query.length), match: false },
  ].filter((part) => part.text)
})

function handleKeydown(event: KeyboardEvent) {
  if (event.altKey && event.key.startsWith('Arrow')) {
    event.preventDefault()
    emit('keyMove', event.key as 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown')
  } else if ((event.key === 'Enter' || event.key === ' ') && event.target === event.currentTarget) {
    event.preventDefault()
    emit('open')
  }
}
</script>

<style scoped>
.assignment-card {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  cursor: grab;
  transition:
    transform var(--duration-fast) ease,
    box-shadow var(--duration-fast) ease;
}
.assignment-card:hover,
.assignment-card:focus-within {
  box-shadow: var(--shadow-popover);
  transform: translateY(-2px);
}
.assignment-card:focus-visible {
  outline: 2px solid var(--color-accent);
}
.assignment-card--overdue {
  animation: overdue-once 900ms ease-out 1;
}
.assignment-card__title {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text);
  font: inherit;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
}
.assignment-card__title mark {
  background: var(--color-warning-soft);
  color: var(--color-text);
}
.assignment-card__course,
.assignment-card__footer,
.assignment-card__footer > span {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--color-text-secondary);
  font-size: var(--text-small);
}
.assignment-card__footer {
  justify-content: space-between;
}
@keyframes overdue-once {
  50% {
    box-shadow: 0 0 0 3px var(--color-danger-soft);
  }
}
@media (prefers-reduced-motion: reduce) {
  .assignment-card {
    transition: none;
    animation: none;
  }
  .assignment-card:hover,
  .assignment-card:focus-within {
    transform: none;
  }
}
</style>
