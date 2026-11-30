<template>
  <Teleport to="body">
    <Transition name="assignment-drawer">
      <div
        v-if="assignment"
        class="assignment-drawer-backdrop"
        @click.self="emit('close')"
        @keydown="handleKeydown"
      >
        <section
          ref="drawer"
          class="assignment-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby="assignment-drawer-title"
          tabindex="-1"
        >
          <header class="assignment-drawer__header">
            <div>
              <span class="assignment-drawer__eyebrow">Assignment details</span>
              <h2 id="assignment-drawer-title">{{ assignment.title || 'Untitled assignment' }}</h2>
            </div>
            <div class="assignment-drawer__saved" role="status" aria-live="polite">
              {{ error || savedStatus }}
            </div>
            <button
              type="button"
              class="assignment-drawer__close"
              aria-label="Close assignment details"
              @click="emit('close')"
            >
              <X :size="19" aria-hidden="true" />
            </button>
          </header>
          <div class="assignment-drawer__body">
            <AppField for-id="drawer-title" label="Title" required>
              <AppInput
                id="drawer-title"
                :model-value="assignment.title"
                @update:model-value="update({ title: String($event ?? '') })"
              />
            </AppField>
            <AppField for-id="drawer-course" label="Course">
              <select
                id="drawer-course"
                class="ui-field"
                :value="assignment.course"
                @change="update({ course: ($event.target as HTMLSelectElement).value })"
              >
                <option value="">No course</option>
                <option v-for="course in courses" :key="course.id" :value="course.title">
                  {{ course.title }}
                </option>
                <option
                  v-if="
                    assignment?.course &&
                    !courses.some((course) => course.title === assignment?.course)
                  "
                  :value="assignment?.course ?? ''"
                >
                  {{ assignment.course }}
                </option>
              </select>
            </AppField>
            <RouterLink
              v-if="linkedCourse"
              class="assignment-drawer__course-link"
              :to="{ path: '/courses', query: { course: String(linkedCourse.id) } }"
              @click="emit('close')"
            >
              <CourseIcon :emoji="linkedCourse.emoji" :size="15" />
              Go to {{ linkedCourse.title }}
              <ArrowUpRight :size="15" aria-hidden="true" />
            </RouterLink>
            <AppField for-id="drawer-due" label="Due date and time">
              <AppInput
                id="drawer-due"
                type="datetime-local"
                :model-value="dateTimeValue"
                @update:model-value="updateDueDate(String($event ?? ''))"
              />
            </AppField>
            <AppField for-id="drawer-priority" label="Priority">
              <select
                id="drawer-priority"
                class="ui-field"
                :value="assignment.priority ?? 'medium'"
                @change="
                  update({
                    priority: ($event.target as HTMLSelectElement).value as AssignmentPriority,
                  })
                "
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </AppField>
            <AppField for-id="drawer-status" label="Status">
              <select
                id="drawer-status"
                class="ui-field"
                :value="normalizeAssignmentStatus(assignment.status)"
                @change="
                  emit('status', ($event.target as HTMLSelectElement).value as AssignmentStatus)
                "
              >
                <option value="pending">Pending</option>
                <option value="submitted">Submitted</option>
                <option value="graded">Graded</option>
              </select>
            </AppField>
            <AppField
              v-if="normalizeAssignmentStatus(assignment.status) === 'graded'"
              for-id="drawer-grade"
              label="Grade"
            >
              <AppInput
                id="drawer-grade"
                :model-value="assignment.grade ?? ''"
                placeholder="e.g. A or 18/20"
                @update:model-value="update({ grade: String($event ?? '') })"
              />
            </AppField>
            <AppField for-id="drawer-notes" label="Notes">
              <AppTextarea
                id="drawer-notes"
                :model-value="assignment.notes ?? ''"
                :rows="4"
                placeholder="Notes about this assignment"
                @update:model-value="update({ notes: String($event ?? '') })"
              />
            </AppField>
            <Checklist
              :model-value="assignment.checklist"
              @update:model-value="update({ checklist: $event })"
              @submit="emit('status', 'submitted')"
            />
          </div>
          <footer class="assignment-drawer__footer">
            <AppButton variant="danger" @click="emit('delete')">
              <Trash2 :size="16" aria-hidden="true" /> Delete
            </AppButton>
            <RouterLink
              v-if="assignment.dueDate"
              class="ui-button ui-button--secondary"
              :to="scheduleLink"
              @click="emit('close')"
            >
              <CalendarDays :size="16" aria-hidden="true" /> Show in schedule
            </RouterLink>
          </footer>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowUpRight, CalendarDays, Trash2, X } from '@lucide/vue'
import CourseIcon from '@/components/courses/CourseIcon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppField from '@/components/ui/AppField.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppTextarea from '@/components/ui/AppTextarea.vue'
import Checklist from '@/components/assignments/Checklist.vue'
import {
  normalizeAssignmentStatus,
  type AssignmentPriority,
  type AssignmentStatus,
} from '@/composables/useAssignments'
import type { Assignment, Course } from '@/services/localData'

const props = defineProps<{
  assignment: Assignment | null
  courses: Course[]
  savedStatus: string
  error: string
}>()
const emit = defineEmits<{
  close: []
  delete: []
  status: [status: AssignmentStatus]
  'update:assignment': [assignment: Assignment]
}>()
const drawer = ref<HTMLElement | null>(null)
let priorFocus: HTMLElement | null = null
const linkedCourse = computed(() =>
  props.courses.find((course) => course.title === props.assignment?.course),
)
const dateTimeValue = computed(() => {
  const due = props.assignment?.dueDate ?? ''
  if (!due) return ''
  return due.includes('T') ? due.slice(0, 16) : `${due}T23:59`
})
const scheduleLink = computed(() => ({
  path: '/schedule',
  query: { date: props.assignment?.dueDate.split('T')[0] ?? '', view: 'day' },
}))

function update(patch: Partial<Assignment>) {
  if (!props.assignment) return
  emit('update:assignment', { ...props.assignment, ...patch })
}

function updateDueDate(value: string) {
  update({ dueDate: value })
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
    return
  }
  if (event.key !== 'Tab' || !drawer.value) return
  const focusable = [
    ...drawer.value.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]',
    ),
  ]
  if (!focusable.length) return
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(
  () => props.assignment?.id ?? null,
  async (id, previousId) => {
    if (id !== null) {
      if (previousId === null)
        priorFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
      await nextTick()
      drawer.value?.querySelector<HTMLElement>('input,button')?.focus()
    } else if (previousId !== null) priorFocus?.focus()
  },
)
</script>

<style scoped>
.assignment-drawer-backdrop {
  position: fixed;
  z-index: 80;
  inset: 0;
  display: flex;
  justify-content: flex-end;
  background: color-mix(in srgb, var(--color-text) 45%, transparent);
}
.assignment-drawer {
  display: flex;
  width: min(34rem, 100%);
  height: 100%;
  flex-direction: column;
  overflow: hidden;
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-popover);
}
.assignment-drawer__header {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-4);
  border-bottom: 1px solid var(--color-border);
}
.assignment-drawer__eyebrow {
  color: var(--color-text-muted);
  font-size: var(--text-small);
}
.assignment-drawer__header h2 {
  margin: var(--space-1) 0 0;
  overflow-wrap: anywhere;
  font-size: var(--text-h2);
}
.assignment-drawer__saved {
  color: var(--color-text-muted);
  font-size: var(--text-small);
}
.assignment-drawer__close {
  display: grid;
  width: 2.5rem;
  height: 2.5rem;
  place-items: center;
  border: 0;
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--color-text);
  cursor: pointer;
}
.assignment-drawer__close:hover {
  background: var(--color-surface-hover);
}
.assignment-drawer__body {
  display: grid;
  flex: 1;
  align-content: start;
  gap: var(--space-4);
  overflow: auto;
  padding: var(--space-4);
}
.assignment-drawer__course-link {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--color-accent);
  font-weight: 600;
  text-decoration: none;
}
.assignment-drawer__footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-4);
  border-top: 1px solid var(--color-border);
}
.assignment-drawer-enter-active,
.assignment-drawer-leave-active {
  transition: opacity var(--duration-fast) ease;
}
.assignment-drawer-enter-active .assignment-drawer,
.assignment-drawer-leave-active .assignment-drawer {
  transition: transform var(--duration-fast) ease;
}
.assignment-drawer-enter-from,
.assignment-drawer-leave-to {
  opacity: 0;
}
.assignment-drawer-enter-from .assignment-drawer,
.assignment-drawer-leave-to .assignment-drawer {
  transform: translateX(1rem);
}
@media (max-width: 48rem) {
  .assignment-drawer {
    width: 100%;
  }
}
@media (prefers-reduced-motion: reduce) {
  .assignment-drawer-enter-active,
  .assignment-drawer-leave-active,
  .assignment-drawer-enter-active .assignment-drawer,
  .assignment-drawer-leave-active .assignment-drawer {
    transition: none;
  }
}
</style>
