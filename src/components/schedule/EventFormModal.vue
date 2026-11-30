<template>
  <AppModal
    :open="open"
    :title="event ? 'Edit event' : 'Add event'"
    description="Add the details for your schedule."
    @close="emit('close')"
  >
    <form class="event-form" @submit.prevent="submit">
      <p v-if="error" class="event-form__error" role="alert">{{ error }}</p>
      <AppField for-id="planner-event-title" label="Title" required>
        <AppInput
          id="planner-event-title"
          v-model="draft.title"
          maxlength="120"
          required
          placeholder="e.g. Study group"
        />
      </AppField>
      <AppField for-id="planner-event-date" label="Date" required>
        <AppInput id="planner-event-date" v-model="draft.date" type="date" required />
      </AppField>
      <div class="event-form__time">
        <AppField for-id="planner-event-start" label="Start time" required>
          <AppInput id="planner-event-start" v-model="draft.start" type="time" required />
        </AppField>
        <AppField for-id="planner-event-end" label="End time" required>
          <AppInput id="planner-event-end" v-model="draft.end" type="time" required />
        </AppField>
      </div>
      <AppField for-id="planner-event-course" label="Link to">
        <select id="planner-event-course" v-model="draft.courseId" class="ui-field">
          <option value="">Personal event</option>
          <option v-for="course in courses" :key="course.id" :value="String(course.id)">
            {{ course.title }}
          </option>
        </select>
      </AppField>
      <AppField for-id="planner-event-color" label="Event color">
        <select id="planner-event-color" v-model="draft.color" class="ui-field">
          <option value="">Use linked course color</option>
          <option v-for="option in colors" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </AppField>
      <AppField for-id="planner-event-location" label="Location">
        <AppInput id="planner-event-location" v-model="draft.location" placeholder="Optional" />
      </AppField>
      <AppField for-id="planner-event-notes" label="Notes">
        <textarea
          id="planner-event-notes"
          v-model="draft.notes"
          class="ui-field event-form__notes"
          rows="3"
        />
      </AppField>
      <AppField for-id="planner-event-repeat" label="Repeat">
        <select id="planner-event-repeat" v-model="draft.repeat" class="ui-field">
          <option value="none">Does not repeat</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </select>
      </AppField>
      <div class="event-form__preview">
        <span class="event-form__chip" :class="draft.courseId ? courseClass : ''">{{
          draft.title || 'Event preview'
        }}</span>
        <span>{{ draft.start || '09:00' }} – {{ draft.end || '10:00' }}</span>
      </div>
      <footer class="event-form__actions">
        <AppButton variant="secondary" type="button" @click="emit('close')">Cancel</AppButton>
        <AppButton type="submit">Save event</AppButton>
      </footer>
    </form>
  </AppModal>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppField from '@/components/ui/AppField.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppModal from '@/components/ui/AppModal.vue'
import type { CalendarEvent, Course, CourseColor } from '@/services/localData'

export interface EventDraft {
  title: string
  date: string
  start: string
  end: string
  courseId: string
  color: CourseColor | ''
  location: string
  notes: string
  repeat: 'none' | 'daily' | 'weekly'
}
const props = defineProps<{
  open: boolean
  event: CalendarEvent | null
  courses: Course[]
  initialDate: string
  initialStart?: string
  initialEnd?: string
  initialCourseId?: number
  initialTitle?: string
}>()
const emit = defineEmits<{ close: []; save: [draft: EventDraft] }>()
const emptyDraft = (): EventDraft => ({
  title: props.initialTitle ?? '',
  date: props.initialDate,
  start: props.initialStart ?? '09:00',
  end: props.initialEnd ?? '10:00',
  courseId: props.initialCourseId ? String(props.initialCourseId) : '',
  color: '',
  location: '',
  notes: '',
  repeat: 'none',
})
const draft = reactive<EventDraft>(emptyDraft())
const error = ref('')
const colors: { value: CourseColor; label: string }[] = [
  { value: 'accent', label: 'Blue' },
  { value: 'info', label: 'Sky' },
  { value: 'success', label: 'Green' },
  { value: 'warning', label: 'Amber' },
  { value: 'danger', label: 'Red' },
  { value: 'warm', label: 'Orange' },
  { value: 'neutral', label: 'Gray' },
]
const selectedCourse = computed(() =>
  props.courses.find((course) => course.id === Number(draft.courseId)),
)
const courseClass = computed(() => `course-color--${selectedCourse.value?.color ?? 'accent'}`)

watch(
  () =>
    [
      props.open,
      props.event,
      props.initialDate,
      props.initialStart,
      props.initialEnd,
      props.initialCourseId,
      props.initialTitle,
    ] as const,
  ([open, event]) => {
    if (!open) return
    Object.assign(draft, emptyDraft())
    error.value = ''
    if (event) {
      const start = new Date(event.start)
      const end = new Date(event.end)
      Object.assign(draft, {
        title: event.title,
        date: dateInput(start),
        start: timeInput(start),
        end: timeInput(end),
        courseId: event.courseId ? String(event.courseId) : '',
        color: event.color ?? '',
        location: event.location ?? '',
        notes: event.notes ?? event.content ?? '',
        repeat: event.repeat ?? 'none',
      })
    }
  },
  { immediate: true },
)

function dateInput(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
function timeInput(date: Date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}
function submit() {
  error.value = ''
  if (!draft.title.trim()) {
    error.value = 'Enter an event title.'
    return
  }
  if (draft.end <= draft.start) {
    error.value = 'End time must be after the start time.'
    return
  }
  emit('save', { ...draft })
}
</script>

<style scoped>
.event-form {
  display: grid;
  gap: var(--space-3);
}
.event-form__time {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
}
.event-form__notes {
  min-height: 5rem;
  resize: vertical;
}
.event-form__error {
  margin: 0;
  color: var(--color-danger);
}
.event-form__preview {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-muted);
  font-size: var(--text-small);
}
.event-form__chip {
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-control);
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
.event-form__chip.course-color--info {
  background: var(--color-info-soft);
  color: var(--color-info);
}
.event-form__chip.course-color--success {
  background: var(--color-success-soft);
  color: var(--color-success);
}
.event-form__chip.course-color--warning {
  background: var(--color-warning-soft);
  color: var(--color-warning);
}
.event-form__chip.course-color--danger {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}
.event-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  padding-top: var(--space-2);
}
@media (max-width: 30rem) {
  .event-form__time {
    grid-template-columns: 1fr;
  }
}
</style>
