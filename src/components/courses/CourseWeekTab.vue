<template>
  <section class="course-tab-content" aria-labelledby="course-week-heading">
    <div class="course-tab-heading">
      <div>
        <h3 id="course-week-heading">Week at a glance</h3>
        <p>Meetings and schedule events linked to this course.</p>
      </div>
      <RouterLink
        class="ui-button ui-button--secondary"
        :to="{ path: '/schedule', query: { view: 'week' } }"
      >
        Open schedule
      </RouterLink>
    </div>
    <p v-if="error" class="courses-error" role="alert">{{ error }}</p>
    <div class="course-week-grid" aria-label="Weekly course timetable">
      <section v-for="day in weekDays" :key="day.index" class="course-week-day">
        <h4>
          {{ day.label }} <span>{{ day.dateLabel }}</span>
        </h4>
        <button
          type="button"
          class="course-week-add"
          :aria-label="`Add a meeting on ${day.label}`"
          @click="openMeeting(day.index)"
        >
          <Plus :size="14" aria-hidden="true" />
          Add meeting
        </button>
        <button
          v-for="entry in day.meetings"
          :key="`meeting-${entry.index}`"
          type="button"
          class="course-week-block course-week-block--meeting"
          :aria-label="`Edit meeting on ${day.label}, ${entry.meeting.start} to ${entry.meeting.end}`"
          @click="openMeeting(day.index, entry.index)"
        >
          <strong>Course meeting</strong>
          <span>{{ entry.meeting.start }} – {{ entry.meeting.end }}</span>
        </button>
        <button
          v-for="event in day.events"
          :key="`event-${event.id}`"
          type="button"
          class="course-week-block course-week-block--event"
          :aria-label="`Edit event ${event.title}`"
          @click="openEvent(event)"
        >
          <strong>{{ event.title }}</strong>
          <span>{{ formatTime(event.start) }} – {{ formatTime(event.end) }}</span>
        </button>
        <RouterLink
          v-for="event in day.events"
          :key="`schedule-${event.id}`"
          class="course-week-schedule-link"
          :to="{ path: '/schedule', query: { date: event.start.slice(0, 10), view: 'day' } }"
        >
          View in schedule
        </RouterLink>
        <button
          v-if="!day.meetings.length && !day.events.length"
          type="button"
          class="course-week-empty"
          :aria-label="`Add a meeting on ${day.label}`"
          @click="openMeeting(day.index)"
        >
          Nothing scheduled — add a meeting
        </button>
      </section>
    </div>

    <AppModal
      :open="editorOpen"
      :title="
        editorMode === 'meeting'
          ? meetingIndex === null
            ? 'Add course meeting'
            : 'Edit course meeting'
          : 'Edit schedule event'
      "
      description="Keep the course timetable up to date."
      @close="closeEditor"
    >
      <form class="course-week-form" @submit.prevent="saveEditor">
        <p v-if="formError" class="courses-error" role="alert">{{ formError }}</p>
        <AppField
          v-if="editorMode === 'event'"
          for-id="course-event-title"
          label="Event title"
          required
        >
          <AppInput id="course-event-title" v-model="eventTitle" required maxlength="120" />
        </AppField>
        <AppField v-if="editorMode === 'meeting'" for-id="course-meeting-day" label="Day" required>
          <select id="course-meeting-day" v-model.number="meetingDay" class="ui-field">
            <option v-for="day in weekDays" :key="day.index" :value="day.index">
              {{ day.label }}
            </option>
          </select>
        </AppField>
        <AppField v-if="editorMode === 'event'" for-id="course-event-date" label="Date" required>
          <AppInput id="course-event-date" v-model="eventDate" type="date" required />
        </AppField>
        <AppField for-id="course-start-time" label="Start time" required>
          <AppInput id="course-start-time" v-model="startTime" type="time" required />
        </AppField>
        <AppField for-id="course-end-time" label="End time" required>
          <AppInput id="course-end-time" v-model="endTime" type="time" required />
        </AppField>
        <div class="course-week-form__actions">
          <AppButton
            v-if="editorMode === 'meeting' && meetingIndex !== null"
            variant="danger"
            type="button"
            @click="deleteMeeting"
          >
            Remove meeting
          </AppButton>
          <AppButton
            v-if="editorMode === 'event'"
            variant="danger"
            type="button"
            @click="deleteEvent"
          >
            Remove event
          </AppButton>
          <span />
          <AppButton variant="secondary" type="button" @click="closeEditor">Cancel</AppButton>
          <AppButton type="submit">Save</AppButton>
        </div>
      </form>
    </AppModal>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Plus } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import AppButton from '@/components/ui/AppButton.vue'
import AppField from '@/components/ui/AppField.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppModal from '@/components/ui/AppModal.vue'
import {
  localData,
  type CalendarEvent,
  type Course,
  type CourseMeeting,
} from '@/services/localData'

interface WeekDay {
  index: number
  label: string
  dateLabel: string
  date: Date
  meetings: { meeting: CourseMeeting; index: number }[]
  events: CalendarEvent[]
}

const props = defineProps<{ course: Course; events: CalendarEvent[] }>()
const emit = defineEmits<{
  'update:meetings': [meetings: CourseMeeting[]]
  changed: []
}>()
const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const editorOpen = ref(false)
const editorMode = ref<'meeting' | 'event'>('meeting')
const meetingDay = ref(0)
const meetingIndex = ref<number | null>(null)
const eventId = ref<number | null>(null)
const eventTitle = ref('')
const eventDate = ref('')
const startTime = ref('09:00')
const endTime = ref('10:00')
const formError = ref('')
const error = ref('')

const weekDays = computed<WeekDay[]>(() => {
  const today = new Date()
  const monday = new Date(today)
  monday.setHours(0, 0, 0, 0)
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7))
  const meetings = props.course.meetings ?? []
  return weekdays.map((label, index) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + index)
    return {
      index,
      label,
      date,
      dateLabel: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      meetings: meetings
        .map((meeting, meetingArrayIndex) => ({ meeting, index: meetingArrayIndex }))
        .filter(({ meeting }) => meeting.day === index),
      events: props.events.filter((event) => {
        const eventDate = new Date(event.start)
        return (
          Number.isFinite(eventDate.getTime()) &&
          eventDate.getFullYear() === date.getFullYear() &&
          eventDate.getMonth() === date.getMonth() &&
          eventDate.getDate() === date.getDate()
        )
      }),
    }
  })
})

function openMeeting(day: number, index: number | null = null) {
  editorMode.value = 'meeting'
  meetingDay.value = day
  meetingIndex.value = index
  eventId.value = null
  formError.value = ''
  const meeting = index === null ? undefined : props.course.meetings?.[index]
  startTime.value = meeting?.start ?? '09:00'
  endTime.value = meeting?.end ?? '10:00'
  editorOpen.value = true
}

function openEvent(event: CalendarEvent) {
  editorMode.value = 'event'
  eventId.value = event.id
  meetingIndex.value = null
  eventTitle.value = event.title
  const start = new Date(event.start)
  const end = new Date(event.end)
  eventDate.value = toDateInput(start)
  startTime.value = toTimeInput(start)
  endTime.value = toTimeInput(end)
  formError.value = ''
  editorOpen.value = true
}

function toDateInput(date: Date) {
  if (!Number.isFinite(date.getTime())) return ''
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function toTimeInput(date: Date) {
  return Number.isFinite(date.getTime())
    ? `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    : '09:00'
}

function closeEditor() {
  editorOpen.value = false
  formError.value = ''
}

function validateTime() {
  if (!startTime.value || !endTime.value || startTime.value >= endTime.value) {
    formError.value = 'Choose an end time that is later than the start time.'
    return false
  }
  return true
}

function saveEditor() {
  formError.value = ''
  if (!validateTime()) return
  try {
    if (editorMode.value === 'meeting') {
      if (!isWeekday(meetingDay.value)) {
        formError.value = 'Choose a valid day of the week.'
        return
      }
      const meetings = [...(props.course.meetings ?? [])]
      const meeting: CourseMeeting = {
        day: meetingDay.value,
        start: startTime.value,
        end: endTime.value,
      }
      if (meetingIndex.value === null) meetings.push(meeting)
      else meetings[meetingIndex.value] = meeting
      emit('update:meetings', meetings)
    } else {
      const title = eventTitle.value.trim()
      if (!title || !eventDate.value) {
        formError.value = 'Enter an event title and date.'
        return
      }
      const start = `${eventDate.value}T${startTime.value}`
      const end = `${eventDate.value}T${endTime.value}`
      const event = props.events.find((item) => item.id === eventId.value)
      if (!event) throw new Error('This schedule event is no longer available.')
      const updated = localData.events.update(event.id, {
        title,
        start,
        end,
        course: event.course,
        content: event.content,
      })
      if (!updated) throw new Error('This schedule event is no longer available.')
      emit('changed')
    }
    closeEditor()
  } catch (cause) {
    formError.value = cause instanceof Error ? cause.message : 'Could not save this timetable item.'
    console.error('Failed to save course timetable item:', cause)
  }
}

function isWeekday(value: number): value is CourseMeeting['day'] {
  return Number.isInteger(value) && value >= 0 && value <= 6
}

function deleteMeeting() {
  if (meetingIndex.value === null) return
  const meetings = [...(props.course.meetings ?? [])]
  meetings.splice(meetingIndex.value, 1)
  emit('update:meetings', meetings)
  closeEditor()
}

function deleteEvent() {
  if (eventId.value === null) return
  try {
    localData.events.delete(eventId.value)
    emit('changed')
    closeEditor()
  } catch (cause) {
    formError.value = cause instanceof Error ? cause.message : 'Could not remove this event.'
    console.error('Failed to delete course schedule event:', cause)
  }
}

function formatTime(value: string) {
  const date = new Date(value)
  return Number.isFinite(date.getTime())
    ? date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
    : 'Time not set'
}
</script>

<style scoped>
.course-week-schedule-link {
  color: var(--color-accent);
  font-size: var(--text-small);
  font-weight: 600;
}
</style>
