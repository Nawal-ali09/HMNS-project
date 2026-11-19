<template>
  <AppShell>
    <div class="schedule-page">
      <AppPageHeader
        title="Schedule"
        subtitle="Plan your week and keep every important event in view."
      >
        <template #actions>
          <AppButton @click="openCreateModal">
            <Plus :size="17" aria-hidden="true" />
            Add event
          </AppButton>
        </template>
      </AppPageHeader>

      <p v-if="pageError" class="schedule-error" role="alert">
        {{ pageError }}
        <AppButton variant="ghost" @click="loadSchedule">Try again</AppButton>
      </p>

      <!-- <AppCard class="schedule-calendar">
        <VueCal
          class="schedule-week-calendar"
          default-view="week"
          hide-title
          time
          :events="calendarEvents"
          @event-click="handleEventClick"
        />
      </AppCard> -->

      <AppCard class="schedule-agenda">
        <div class="schedule-agenda__header">
          <div>
            <h2>Day agenda</h2>
            <p>{{ formatFullDate(selectedDay) }}</p>
          </div>
          <div class="schedule-day-controls">
            <AppButton
              variant="ghost"
              icon-only
              aria-label="Previous day"
              @click="moveSelectedDay(-1)"
            >
              <ChevronLeft :size="18" aria-hidden="true" />
            </AppButton>
            <AppButton variant="secondary" @click="selectedDay = startOfDay(new Date())">
              Today
            </AppButton>
            <AppButton
              variant="ghost"
              icon-only
              aria-label="Next day"
              @click="moveSelectedDay(1)"
            >
              <ChevronRight :size="18" aria-hidden="true" />
            </AppButton>
          </div>
        </div>

        <div class="schedule-week-strip" role="group" aria-label="Choose a day">
          <button
            v-for="day in weekDays"
            :key="dateKey(day)"
            type="button"
            class="schedule-week-day"
            :class="{ 'is-selected': dateKey(day) === dateKey(selectedDay) }"
            :aria-pressed="dateKey(day) === dateKey(selectedDay)"
            @click="selectedDay = day"
          >
            <span>{{ day.toLocaleDateString(undefined, { weekday: 'short' }) }}</span>
            <strong>{{ day.getDate() }}</strong>
          </button>
        </div>

        <div v-if="agendaEvents.length" class="schedule-agenda__list">
          <button
            v-for="event in agendaEvents"
            :key="event.id"
            type="button"
            class="schedule-agenda-event"
            :class="courseToneClass(event.course)"
            @click="handleEventClick(event)"
          >
            <span class="schedule-agenda-event__time">
              {{ formatTime(event.start) }}–{{ formatTime(event.end) }}
            </span>
            <span class="schedule-agenda-event__content">
              <strong>{{ event.title }}</strong>
              <small>{{ event.course || 'Personal event' }}</small>
            </span>
            <ChevronRight :size="18" aria-hidden="true" />
          </button>
        </div>
        <AppEmptyState
          v-else
          title="Nothing scheduled for this day"
          description="Add an event to make a plan for this day."
        >
          <template #icon><CalendarDays :size="22" aria-hidden="true" /></template>
          <template #action>
            <AppButton variant="secondary" @click="openCreateModal">
              <Plus :size="16" aria-hidden="true" />
              Add event
            </AppButton>
          </template>
        </AppEmptyState>
      </AppCard>

      <Transition name="schedule-toast">
        <div v-if="toastMessage" class="schedule-toast" role="status" aria-live="polite">
          <span>{{ toastMessage }}</span>
          <AppButton
            variant="ghost"
            icon-only
            aria-label="Dismiss notification"
            @click="clearToast"
          >
            <X :size="17" aria-hidden="true" />
          </AppButton>
        </div>
      </Transition>

      <AppModal
        :open="isFormOpen"
        :title="isEditing ? 'Edit event' : 'Add event'"
        description="Add the time and details so your schedule stays useful."
        @close="closeEventForm"
      >
        <form class="schedule-form" @submit.prevent="saveEvent">
          <p v-if="formError" class="schedule-error" role="alert">{{ formError }}</p>
          <AppField for-id="schedule-event-title" label="Title" required>
            <AppInput
              id="schedule-event-title"
              v-model="eventForm.title"
              placeholder="e.g. Biology lecture"
              required
            />
          </AppField>
          <AppField for-id="schedule-event-course" label="Course">
            <select id="schedule-event-course" v-model="eventForm.course" class="ui-field">
              <option value="">Personal event</option>
              <option v-for="course in courses" :key="course.id" :value="course.title">
                {{ course.title }}
              </option>
            </select>
          </AppField>
          <AppField for-id="schedule-event-start" label="Start" required>
            <AppInput
              id="schedule-event-start"
              v-model="eventForm.start"
              type="datetime-local"
              required
            />
          </AppField>
          <AppField for-id="schedule-event-end" label="End" required>
            <AppInput
              id="schedule-event-end"
              v-model="eventForm.end"
              type="datetime-local"
              required
            />
          </AppField>
          <AppField for-id="schedule-event-details" label="Details">
            <textarea
              id="schedule-event-details"
              v-model="eventForm.content"
              class="ui-field schedule-form__details"
              placeholder="Add a room, reminder, or other helpful detail"
              rows="3"
            />
          </AppField>
          <div class="schedule-form__actions">
            <AppButton variant="secondary" type="button" @click="closeEventForm">
              Cancel
            </AppButton>
            <AppButton type="submit" :loading="isSaving">
              {{ isEditing ? 'Save changes' : 'Add event' }}
            </AppButton>
          </div>
        </form>
      </AppModal>

      <AppModal
        :open="isDetailsOpen"
        title="Event details"
        @close="closeEventDetails"
      >
        <dl v-if="selectedEvent" class="schedule-details">
          <div>
            <dt>Title</dt>
            <dd>{{ selectedEvent.title }}</dd>
          </div>
          <div>
            <dt>Course</dt>
            <dd>{{ selectedEvent.course || 'Personal event' }}</dd>
          </div>
          <div>
            <dt>When</dt>
            <dd>
              {{ formatFullDate(selectedEvent.start) }},
              {{ formatTime(selectedEvent.start) }}–{{ formatTime(selectedEvent.end) }}
            </dd>
          </div>
          <div v-if="selectedEvent.content">
            <dt>Details</dt>
            <dd>{{ selectedEvent.content }}</dd>
          </div>
        </dl>
        <template #footer>
          <AppButton variant="danger" @click="requestDelete">
            <Trash2 :size="16" aria-hidden="true" />
            Delete
          </AppButton>
          <AppButton variant="secondary" @click="editEvent">
            <Pencil :size="16" aria-hidden="true" />
            Edit event
          </AppButton>
        </template>
      </AppModal>

      <AppModal
        :open="isDeleteConfirmOpen"
        title="Delete this event?"
        description="This event will be removed from your schedule."
        @close="isDeleteConfirmOpen = false"
      >
        <template #footer>
          <AppButton variant="secondary" @click="isDeleteConfirmOpen = false">
            Keep event
          </AppButton>
          <AppButton variant="danger" :loading="isDeleting" @click="deleteEvent">
            Delete event
          </AppButton>
        </template>
      </AppModal>
    </div>
  </AppShell>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import 'vue-cal/dist/vuecal.css'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
  X,
} from '@lucide/vue'
import AppShell from '@/components/AppShell.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import AppField from '@/components/ui/AppField.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppPageHeader from '@/components/ui/AppPageHeader.vue'
import { localData, type CalendarEvent, type Course } from '@/services/localData'

interface EventForm {
  title: string
  course: string
  start: string
  end: string
  content: string
}

const route = useRoute()
const router = useRouter()
const events = ref<CalendarEvent[]>([])
const courses = ref<Course[]>([])
const selectedEvent = ref<CalendarEvent | null>(null)
const selectedDay = ref(startOfDay(new Date()))
const isFormOpen = ref(false)
const isDetailsOpen = ref(false)
const isDeleteConfirmOpen = ref(false)
const isEditing = ref(false)
const isSaving = ref(false)
const isDeleting = ref(false)
const formError = ref('')
const pageError = ref('')
const toastMessage = ref('')
let toastTimer: ReturnType<typeof setTimeout> | undefined

const eventForm = ref<EventForm>(emptyEventForm())

const weekDays = computed(() => {
  const monday = startOfDay(selectedDay.value)
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday)
    day.setDate(monday.getDate() + index)
    return day
  })
})

const agendaEvents = computed(() =>
  events.value
    .filter((event) => dateKey(new Date(event.start)) === dateKey(selectedDay.value))
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()),
)

function emptyEventForm(): EventForm {
  return { title: '', course: '', start: '', end: '', content: '' }
}

function startOfDay(date: Date) {
  const day = new Date(date)
  day.setHours(0, 0, 0, 0)
  return day
}

function dateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatFullDate(value: Date | string) {
  return new Date(value).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatTime(value: Date | string) {
  return new Date(value).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function moveSelectedDay(amount: number) {
  const day = new Date(selectedDay.value)
  day.setDate(day.getDate() + amount)
  selectedDay.value = day
}

function courseToneClass(courseName?: string) {
  if (!courseName) return 'course-tone-personal'
  const index = courses.value.findIndex((course) => course.title === courseName)
  return `course-tone-${index < 0 ? 0 : index % 5}`
}

function loadSchedule() {
  try {
    courses.value = localData.courses.list()
    events.value = localData.events.list()
    pageError.value = ''
  } catch (error) {
    pageError.value =
      error instanceof Error ? error.message : 'Could not load your schedule from browser storage.'
    console.error('Failed to load schedule:', error)
  }
}

function openCreateModal() {
  eventForm.value = emptyEventForm()
  selectedEvent.value = null
  isEditing.value = false
  formError.value = ''
  isDetailsOpen.value = false
  isFormOpen.value = true
}

function closeEventForm() {
  isFormOpen.value = false
  eventForm.value = emptyEventForm()
  selectedEvent.value = null
  isEditing.value = false
  formError.value = ''
}

function handleEventClick(event: CalendarEvent) {
  selectedEvent.value = event
  isDetailsOpen.value = true
}

function closeEventDetails() {
  isDetailsOpen.value = false
  selectedEvent.value = null
}

function toLocalDateTime(value: Date | string) {
  const date = new Date(value)
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 16)
}

function editEvent() {
  if (!selectedEvent.value) return
  eventForm.value = {
    title: selectedEvent.value.title,
    course: selectedEvent.value.course || '',
    start: toLocalDateTime(selectedEvent.value.start),
    end: toLocalDateTime(selectedEvent.value.end),
    content: selectedEvent.value.content || '',
  }
  isEditing.value = true
  formError.value = ''
  isDetailsOpen.value = false
  isFormOpen.value = true
}

async function saveEvent() {
  const start = new Date(eventForm.value.start)
  const end = new Date(eventForm.value.end)
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) {
    formError.value = 'Enter a valid start and end time.'
    return
  }
  if (end <= start) {
    formError.value = 'End time must be after the start time.'
    return
  }

  const payload: Omit<CalendarEvent, 'id'> = {
    title: eventForm.value.title.trim(),
    course: eventForm.value.course || undefined,
    start: eventForm.value.start,
    end: eventForm.value.end,
    content: eventForm.value.content.trim() || undefined,
  }
  if (!payload.title) {
    formError.value = 'Enter an event title.'
    return
  }

  isSaving.value = true
  formError.value = ''
  try {
    if (isEditing.value && selectedEvent.value) {
      localData.events.update(selectedEvent.value.id, payload)
      showToast('Event updated')
    } else {
      localData.events.add(payload)
      showToast('Event added')
    }
    loadSchedule()
    closeEventForm()
  } catch (error) {
    formError.value = error instanceof Error ? error.message : 'Could not save this event.'
    console.error('Failed to save event:', error)
  } finally {
    isSaving.value = false
  }
}

function requestDelete() {
  isDetailsOpen.value = false
  isDeleteConfirmOpen.value = true
}

async function deleteEvent() {
  if (!selectedEvent.value) return
  isDeleting.value = true
  try {
    localData.events.delete(selectedEvent.value.id)
    loadSchedule()
    isDeleteConfirmOpen.value = false
    selectedEvent.value = null
    showToast('Event deleted')
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Could not delete this event.'
    console.error('Failed to delete event:', error)
  } finally {
    isDeleting.value = false
  }
}

function showToast(message: string) {
  clearTimeout(toastTimer)
  toastMessage.value = message
  toastTimer = setTimeout(() => {
    toastMessage.value = ''
  }, 3500)
}

function clearToast() {
  clearTimeout(toastTimer)
  toastMessage.value = ''
}

watch(
  () => route.query.create,
  (shouldCreate) => {
    if (!shouldCreate) return
    openCreateModal()
    const query = { ...route.query }
    delete query.create
    router.replace({ path: route.path, query })
  },
  { immediate: true },
)

onMounted(loadSchedule)
onUnmounted(clearToast)
</script>

<style scoped>
.schedule-page {
  display: grid;
  gap: var(--space-6);
  width: 100%;
  min-width: 0;
  padding-bottom: var(--space-8);
}

.schedule-calendar {
  display: block;
  overflow: hidden;
  padding: 0;
}

.schedule-week-calendar {
  height: min(72vh, 48rem);
  min-height: 34rem;
}

:deep(.vuecal) {
  border: 0;
  border-radius: var(--radius-card);
  background: var(--color-surface);
  color: var(--color-text-secondary);
  font: inherit;
}

:deep(.vuecal__header),
:deep(.vuecal__title-bar),
:deep(.vuecal__weekdays-headings) {
  background: var(--color-surface);
  color: var(--color-text);
}

:deep(.vuecal__title-bar) {
  border-bottom: 1px solid var(--color-border);
}

:deep(.vuecal__cell) {
  background: var(--color-surface);
}

:deep(.vuecal__cell:not(:last-child)),
:deep(.vuecal__weekdays-headings > *) {
  border-color: var(--color-border);
}

:deep(.vuecal__cell:hover) {
  background: var(--color-surface-hover);
}

:deep(.vuecal__event) {
  border: 0;
  border-radius: var(--radius-control);
  box-shadow: none;
}

:deep(.vuecal__event.course-tone-0),
.schedule-agenda-event.course-tone-0 {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

:deep(.vuecal__event.course-tone-1),
.schedule-agenda-event.course-tone-1 {
  background: var(--color-success-soft);
  color: var(--color-success);
}

:deep(.vuecal__event.course-tone-2),
.schedule-agenda-event.course-tone-2 {
  background: var(--color-info-soft);
  color: var(--color-info);
}

:deep(.vuecal__event.course-tone-3),
.schedule-agenda-event.course-tone-3 {
  background: var(--color-warning-soft);
  color: var(--color-warning);
}

:deep(.vuecal__event.course-tone-4),
.schedule-agenda-event.course-tone-4 {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}

:deep(.vuecal__event.course-tone-personal),
.schedule-agenda-event.course-tone-personal {
  background: var(--color-surface-muted);
  color: var(--color-text-secondary);
}

.schedule-agenda {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-4);
}

.schedule-agenda__header,
.schedule-day-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.schedule-agenda__header h2,
.schedule-agenda__header p {
  margin: 0;
}

.schedule-agenda__header h2 {
  color: var(--color-text);
  font-size: var(--text-h2);
}

.schedule-agenda__header p {
  margin-top: var(--space-1);
  color: var(--color-text-muted);
  font-size: var(--text-small);
}

.schedule-week-strip {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: var(--space-2);
}

.schedule-week-day {
  display: grid;
  min-height: 3.75rem;
  place-content: center;
  gap: var(--space-1);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  color: var(--color-text-muted);
  font: inherit;
  cursor: pointer;
  transition:
    border-color var(--duration-fast) ease,
    background-color var(--duration-fast) ease,
    color var(--duration-fast) ease;
}

.schedule-week-day strong {
  color: var(--color-text);
  font-size: var(--text-h3);
}

.schedule-week-day:hover {
  border-color: var(--color-accent-border);
  background: var(--color-accent-soft);
}

.schedule-week-day.is-selected {
  border-color: var(--color-accent);
  background: var(--color-accent);
  color: var(--color-text-inverse);
}

.schedule-week-day.is-selected strong {
  color: var(--color-text-inverse);
}

.schedule-week-day:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.schedule-agenda__list {
  display: grid;
  gap: var(--space-2);
}

.schedule-agenda-event {
  display: grid;
  grid-template-columns: minmax(5rem, auto) minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  min-height: 3.5rem;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  text-align: left;
  font: inherit;
  cursor: pointer;
  transition:
    border-color var(--duration-fast) ease,
    transform var(--duration-fast) ease;
}

.schedule-agenda-event:hover {
  transform: translateY(-1px);
  border-color: var(--color-border-strong);
}

.schedule-agenda-event__time {
  font-size: var(--text-small);
  font-weight: 600;
  white-space: nowrap;
}

.schedule-agenda-event__content {
  display: grid;
  min-width: 0;
  gap: var(--space-1);
}

.schedule-agenda-event__content strong,
.schedule-agenda-event__content small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.schedule-agenda-event__content small {
  opacity: 0.8;
}

.schedule-form {
  display: grid;
  gap: var(--space-4);
}

.schedule-form__details {
  min-height: 6rem;
  resize: vertical;
}

.schedule-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  margin-top: var(--space-2);
}

.schedule-details {
  display: grid;
  gap: var(--space-4);
  margin: 0;
}

.schedule-details > div {
  display: grid;
  gap: var(--space-1);
}

.schedule-details dt {
  color: var(--color-text-muted);
  font-size: var(--text-small);
}

.schedule-details dd {
  margin: 0;
  color: var(--color-text);
}

.schedule-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-danger);
  border-radius: var(--radius-control);
  background: var(--color-danger-soft);
  color: var(--color-danger);
}

.schedule-toast {
  position: fixed;
  right: var(--space-6);
  bottom: var(--space-6);
  z-index: 20;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3) var(--space-2) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-popover);
}

.schedule-toast-enter-active,
.schedule-toast-leave-active {
  transition:
    opacity var(--duration-fast) ease,
    transform var(--duration-fast) ease;
}

.schedule-toast-enter-from,
.schedule-toast-leave-to {
  transform: translateY(var(--space-2));
  opacity: 0;
}

@media (max-width: 40rem) {
  .schedule-week-calendar {
    display: none;
  }

  .schedule-agenda {
    gap: var(--space-3);
  }

  .schedule-agenda__header {
    align-items: flex-start;
  }

  .schedule-day-controls {
    gap: var(--space-1);
  }

  .schedule-agenda-event {
    grid-template-columns: minmax(4.5rem, auto) minmax(0, 1fr) auto;
    gap: var(--space-2);
    padding: var(--space-3);
  }

  .schedule-toast {
    right: var(--space-3);
    bottom: calc(var(--space-12) + var(--space-4));
    left: var(--space-3);
    justify-content: space-between;
  }
}
</style>
