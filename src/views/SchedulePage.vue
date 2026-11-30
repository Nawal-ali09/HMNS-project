<template>
  <AppShell>
    <main class="schedule-page" aria-label="Schedule planner">
      <ScheduleHeader
        :range-label="rangeLabel"
        :view="view"
        @today="setDate(startOfDay(new Date()))"
        @move="move"
        @create="openCreate"
        @update:view="setView"
      />

      <p v-if="pageError" class="schedule-error" role="alert">{{ pageError }}</p>

      <div class="schedule-layout" :class="{ 'schedule-layout--collapsed': !sidebarOpen }">
        <aside
          v-if="sidebarOpen"
          class="schedule-sidebar"
          aria-label="Planner navigation and filters"
        >
          <div class="schedule-sidebar__heading">
            <strong>Planner</strong>
            <AppButton variant="ghost" @click="sidebarOpen = false">Collapse</AppButton>
          </div>
          <MiniCalendar :selected="date" @select="setDate" />
          <ScheduleFilters :enabled="enabledFilters" :courses="courses" @toggle="toggleFilter" />
          <UpcomingList :items="upcoming" @open="openItem" />
        </aside>

        <div class="schedule-main">
          <AppButton
            v-if="!sidebarOpen"
            class="schedule-sidebar-toggle"
            variant="ghost"
            @click="sidebarOpen = true"
          >
            Show planner sidebar
          </AppButton>
          <details class="schedule-mobile-filters">
            <summary>Filters and next up</summary>
            <div class="schedule-mobile-filters__panel">
              <ScheduleFilters
                :enabled="enabledFilters"
                :courses="courses"
                @toggle="toggleFilter"
              />
              <UpcomingList :items="upcoming" @open="openItem" />
            </div>
          </details>

          <p v-if="!items.length && hasFiltersOn" class="schedule-empty-message">
            Everything is filtered out.
            <AppButton variant="ghost" @click="resetFilters">Reset filters</AppButton>
          </p>
          <p v-else-if="!items.length" class="schedule-empty-message">
            Nothing scheduled in this range.
            <AppButton variant="secondary" @click="openCreate">Add event</AppButton>
          </p>

          <Transition :name="transitionName" mode="out-in">
            <WeekView
              v-if="view === 'week'"
              key="week"
              :days="visibleWeekDays"
              :items="items"
              :selected-date="date"
              @open="openItem"
              @create="openQuickAdd"
              @select-date="setDate"
              @move="moveEvent"
              @resize="resizeEvent"
            />
            <DayView
              v-else-if="view === 'day'"
              key="day"
              :date="date"
              :items="items"
              @open="openItem"
              @create="openQuickAdd"
              @select-date="setDate"
              @move="moveEvent"
              @resize="resizeEvent"
            />
            <MonthView
              v-else
              key="month"
              :days="range"
              :items="items"
              :selected-date="date"
              @open="openItem"
              @select-date="openDay"
            />
          </Transition>
        </div>
      </div>

      <p class="sr-only" aria-live="polite">{{ liveMessage }}</p>
      <Transition name="schedule-toast">
        <div v-if="toastMessage" class="schedule-toast" role="status" aria-live="polite">
          <span>{{ toastMessage }}</span>
          <AppButton v-if="undoAction" variant="secondary" @click="undoMove">Undo</AppButton>
          <AppButton
            variant="ghost"
            icon-only
            aria-label="Dismiss notification"
            @click="dismissToast"
            ><X :size="17"
          /></AppButton>
        </div>
      </Transition>

      <QuickAddPopover
        :open="quickAddOpen"
        :courses="courses"
        :initial-start="quickStart"
        :initial-end="quickEnd"
        :initial-course-id="queryCourseId"
        @close="quickAddOpen = false"
        @more="openMoreOptions"
        @save="saveQuickEvent"
      />
      <EventFormModal
        :open="formOpen"
        :event="formEvent"
        :courses="courses"
        :initial-date="dateKey(date)"
        :initial-start="quickStart"
        :initial-end="quickEnd"
        :initial-course-id="formInitialCourseId"
        :initial-title="formInitialTitle"
        @close="closeForm"
        @save="saveEvent"
      />
      <EventPopover
        :open="Boolean(activeItem) && !repeatChoiceOpen"
        :item="activeItem"
        @close="activeItem = null"
        @edit="requestEdit"
        @delete="requestDelete"
      />
      <AppModal
        :open="repeatChoiceOpen"
        :title="repeatIntent === 'edit' ? 'Edit repeating event' : 'Delete repeating event'"
        description="Choose whether this change applies to one occurrence or the whole series."
        @close="repeatChoiceOpen = false"
      >
        <div class="repeat-choice">
          <AppButton variant="secondary" @click="chooseRepeatScope('this')">This event</AppButton>
          <AppButton variant="secondary" @click="chooseRepeatScope('all')">All events</AppButton>
        </div>
      </AppModal>
      <AppModal
        :open="deleteConfirmOpen"
        :title="deleteTitle"
        :description="deleteDescription"
        @close="deleteConfirmOpen = false"
      >
        <template #footer>
          <AppButton variant="secondary" @click="deleteConfirmOpen = false">Keep event</AppButton>
          <AppButton variant="danger" @click="confirmDelete">Delete event</AppButton>
        </template>
      </AppModal>
    </main>
  </AppShell>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { X } from '@lucide/vue'
import AppShell from '@/components/AppShell.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppModal from '@/components/ui/AppModal.vue'
import DayView from '@/components/schedule/DayView.vue'
import EventFormModal, { type EventDraft } from '@/components/schedule/EventFormModal.vue'
import EventPopover from '@/components/schedule/EventPopover.vue'
import MiniCalendar from '@/components/schedule/MiniCalendar.vue'
import MonthView from '@/components/schedule/MonthView.vue'
import QuickAddPopover from '@/components/schedule/QuickAddPopover.vue'
import ScheduleFilters from '@/components/schedule/ScheduleFilters.vue'
import ScheduleHeader from '@/components/schedule/ScheduleHeader.vue'
import UpcomingList from '@/components/schedule/UpcomingList.vue'
import WeekView from '@/components/schedule/WeekView.vue'
import {
  dateKey,
  parseDateKey,
  startOfDay,
  useSchedule,
  type ScheduleFilter,
  type ScheduleItem,
  type ScheduleView,
} from '@/composables/useSchedule'
import { localData, type CalendarEvent } from '@/services/localData'

const route = useRoute()
const router = useRouter()
const {
  date,
  view,
  events,
  courses,
  assignments,
  enabledFilters,
  range,
  items,
  upcoming,
  move: moveRange,
  toggleFilter: toggleScheduleFilter,
} = useSchedule()
const pageError = ref('')
const toastMessage = ref('')
const liveMessage = ref('')
const quickAddOpen = ref(false)
const formOpen = ref(false)
const formEvent = ref<CalendarEvent | null>(null)
const activeItem = ref<ScheduleItem | null>(null)
const repeatChoiceOpen = ref(false)
const repeatIntent = ref<'edit' | 'delete'>('edit')
const repeatScope = ref<'this' | 'all'>('all')
const deleteConfirmOpen = ref(false)
const deleteTitle = ref('Delete this event?')
const deleteDescription = ref('This event will be removed from your schedule.')
const isMobile = ref(false)
const sidebarOpen = ref(true)
const transitionName = ref('schedule-slide-next')
const quickStart = ref('09:00')
const quickEnd = ref('10:00')
const formInitialTitle = ref('')
const formInitialCourseId = ref<number | undefined>()
const queryCourseId = computed(() => {
  const value = Number(route.query.course)
  return Number.isSafeInteger(value) && value > 0 ? value : undefined
})
const formOccurrenceDate = ref<string | null>(null)
const pendingDeleteItem = ref<ScheduleItem | null>(null)
const undoAction = ref<(() => void) | null>(null)
let toastTimer: ReturnType<typeof setTimeout> | undefined
let mobileQuery: MediaQueryList | null = null
let scheduleLoaded = false

const weekDays = computed(() => range.value.slice(0, 7))
const visibleWeekDays = computed(() => {
  if (!isMobile.value) return weekDays.value
  const index = weekDays.value.findIndex((day) => dateKey(day) === dateKey(date.value))
  const start = Math.max(0, Math.min(4, index - 1))
  return weekDays.value.slice(start, start + 3)
})
const rangeLabel = computed(() => {
  if (view.value === 'day')
    return date.value.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  if (view.value === 'month')
    return date.value.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
  const start = range.value[0]
  const end = range.value[6]
  const startLabel = start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  const endLabel = end.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  return `${startLabel} – ${endLabel}`
})
const hasFiltersOn = computed(
  () =>
    !enabledFilters.value.includes('classes') ||
    !enabledFilters.value.includes('events') ||
    !enabledFilters.value.includes('personal') ||
    !enabledFilters.value.includes('deadlines') ||
    courses.value.some((course) => !enabledFilters.value.includes(`course:${course.id}`)),
)

function loadSchedule() {
  try {
    const previousFilters = enabledFilters.value
    events.value = localData.events.list()
    courses.value = localData.courses.list()
    assignments.value = localData.assignments.list()
    enabledFilters.value = [
      ...(['classes', 'events', 'personal', 'deadlines'] as const).filter(
        (filter) => !scheduleLoaded || previousFilters.includes(filter),
      ),
      ...courses.value
        .map((course) => `course:${course.id}` as const)
        .filter((filter) => !scheduleLoaded || previousFilters.includes(filter)),
    ]
    scheduleLoaded = true
    pageError.value = ''
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Could not load your schedule.'
    console.error('Failed to load schedule:', error)
  }
}

function setDate(value: Date) {
  date.value = startOfDay(value)
}

function setView(value: ScheduleView) {
  view.value = value
}

function move(direction: number) {
  transitionName.value = direction > 0 ? 'schedule-slide-next' : 'schedule-slide-prev'
  moveRange(direction)
}

function openDay(value: Date) {
  date.value = startOfDay(value)
  view.value = 'day'
}

function toggleFilter(filter: ScheduleFilter) {
  toggleScheduleFilter(filter)
}

function resetFilters() {
  enabledFilters.value = [
    'classes',
    'events',
    'personal',
    'deadlines',
    ...courses.value.map((course) => `course:${course.id}` as const),
  ]
}

function syncUrl() {
  const query = { ...route.query, date: dateKey(date.value), view: view.value }
  if (query.date !== route.query.date || query.view !== route.query.view) {
    void router.replace({ query })
  }
}

function syncFromUrl() {
  date.value = parseDateKey(route.query.date)
  const saved = localStorage.getItem('hmns:schedule:view')
  const candidate = route.query.view
  view.value =
    candidate === 'day' || candidate === 'week' || candidate === 'month'
      ? candidate
      : saved === 'day' || saved === 'month'
        ? saved
        : 'week'
}

function openCreate() {
  activeItem.value = null
  formEvent.value = null
  formInitialTitle.value = ''
  formInitialCourseId.value = queryCourseId.value
  quickStart.value = '09:00'
  quickEnd.value = '10:00'
  formOpen.value = true
}

function openQuickAdd(day: Date, hour: number, startMinute?: number, endMinute?: number) {
  date.value = startOfDay(day)
  quickStart.value = toTimeInput(startMinute ?? hour * 60)
  quickEnd.value = toTimeInput(endMinute ?? (hour + 1) * 60)
  quickAddOpen.value = true
}

function toTimeInput(minuteOfDay: number) {
  const minute = Math.max(0, Math.min(23 * 60 + 59, minuteOfDay))
  return `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`
}

function openMoreOptions(payload: {
  title: string
  start: string
  end: string
  courseId: number | null
}) {
  quickStart.value = payload.start
  quickEnd.value = payload.end
  formInitialTitle.value = payload.title
  formInitialCourseId.value = payload.courseId ?? undefined
  quickAddOpen.value = false
  formEvent.value = null
  formOpen.value = true
}

function saveQuickEvent(payload: {
  title: string
  start: string
  end: string
  courseId: number | null
}) {
  if (!payload.title) return
  const course = courses.value.find((item) => item.id === payload.courseId)
  try {
    localData.events.add({
      title: payload.title,
      start: `${dateKey(date.value)}T${payload.start}:00`,
      end: `${dateKey(date.value)}T${payload.end}:00`,
      course: course?.title,
      courseId: course?.id,
      personal: !course,
    })
    loadSchedule()
    quickAddOpen.value = false
    notify('Event added')
  } catch (error) {
    showError(error, 'Could not add this event.')
  }
}

function eventForItem(item: ScheduleItem): CalendarEvent | null {
  return item.event ?? null
}

function openItem(item: ScheduleItem) {
  activeItem.value = item
}

function asOccurrence(event: CalendarEvent, item: ScheduleItem): CalendarEvent {
  const duration = new Date(event.end).getTime() - new Date(event.start).getTime()
  const start = new Date(item.start)
  const end = new Date(start.getTime() + duration)
  return { ...event, start: toLocalDateTime(start), end: toLocalDateTime(end), repeat: 'none' }
}

function requestEdit() {
  const item = activeItem.value
  const event = item && eventForItem(item)
  if (!item || !event) return
  if (event.repeat && event.repeat !== 'none') {
    repeatIntent.value = 'edit'
    repeatChoiceOpen.value = true
    return
  }
  formEvent.value = event
  formOccurrenceDate.value = null
  activeItem.value = null
  formOpen.value = true
}

function requestDelete() {
  const item = activeItem.value
  if (!item?.event) return
  if (item.event.repeat && item.event.repeat !== 'none') {
    repeatIntent.value = 'delete'
    repeatChoiceOpen.value = true
  } else {
    prepareDelete(item, 'all')
  }
}

function chooseRepeatScope(scope: 'this' | 'all') {
  repeatScope.value = scope
  repeatChoiceOpen.value = false
  const item = activeItem.value
  if (!item?.event) return
  if (repeatIntent.value === 'edit') {
    if (scope === 'this') {
      formOccurrenceDate.value = item.occurrenceDate ?? dateKey(item.start)
      formEvent.value = asOccurrence(item.event, item)
    } else {
      formOccurrenceDate.value = null
      formEvent.value = item.event
    }
    activeItem.value = null
    formOpen.value = true
  } else {
    prepareDelete(item, scope)
  }
}

function prepareDelete(item: ScheduleItem, scope: 'this' | 'all') {
  pendingDeleteItem.value = item
  repeatScope.value = scope
  deleteTitle.value =
    scope === 'this' && item.event?.repeat !== 'none' ? 'Delete this event?' : 'Delete this event?'
  deleteDescription.value =
    scope === 'this'
      ? 'This occurrence will be removed from your schedule.'
      : 'This event will be removed from your schedule.'
  activeItem.value = null
  deleteConfirmOpen.value = true
}

function saveEvent(draft: EventDraft) {
  const wasEditing = Boolean(formEvent.value)
  const course = courses.value.find((item) => item.id === Number(draft.courseId))
  const start = `${draft.date}T${draft.start}:00`
  const end = `${draft.date}T${draft.end}:00`
  const payload: Omit<CalendarEvent, 'id'> = {
    title: draft.title.trim(),
    start,
    end,
    course: course?.title,
    courseId: course?.id,
    personal: !course,
    color: draft.color || undefined,
    location: draft.location.trim() || undefined,
    notes: draft.notes.trim() || undefined,
    content: draft.notes.trim() || undefined,
    repeat: draft.repeat === 'none' ? undefined : draft.repeat,
  }
  try {
    if (formEvent.value && formOccurrenceDate.value) {
      const original = events.value.find((event) => event.id === formEvent.value?.id)
      if (!original) throw new Error('The repeating event could not be found.')
      localData.events.update(original.id, {
        ...original,
        skippedDates: [...new Set([...(original.skippedDates ?? []), formOccurrenceDate.value])],
      })
      localData.events.add({ ...payload, repeat: undefined })
    } else if (formEvent.value) {
      const updated = localData.events.update(formEvent.value.id, payload)
      if (!updated) throw new Error('The event could not be found.')
    } else {
      localData.events.add(payload)
    }
    loadSchedule()
    closeForm()
    notify(wasEditing ? 'Event updated' : 'Event added')
  } catch (error) {
    showError(error, 'Could not save this event.')
  }
}

function closeForm() {
  formOpen.value = false
  formEvent.value = null
  formOccurrenceDate.value = null
  formInitialTitle.value = ''
  formInitialCourseId.value = undefined
}

function eventPayload(
  event: CalendarEvent,
  patch: Partial<CalendarEvent> = {},
): Omit<CalendarEvent, 'id'> {
  const { id, ...current } = event
  void id
  return { ...current, ...patch }
}

function saveOccurrenceChange(
  event: CalendarEvent,
  occurrenceDate: string,
  patch: Partial<CalendarEvent>,
) {
  const recurring = event.repeat && event.repeat !== 'none'
  if (!recurring) {
    localData.events.update(event.id, eventPayload(event, patch))
    return () => localData.events.update(event.id, eventPayload(event))
  }
  const oldSkipped = [...(event.skippedDates ?? [])]
  localData.events.update(event.id, {
    ...event,
    skippedDates: [...new Set([...oldSkipped, occurrenceDate])],
  })
  const created = localData.events.add({
    ...eventPayload(event, patch),
    repeat: undefined,
    skippedDates: undefined,
  })
  return () => {
    localData.events.delete(created.id)
    localData.events.update(event.id, { ...event, skippedDates: oldSkipped })
  }
}

function moveEvent(payload: { id: number; occurrenceDate: string; date: Date; minute: number }) {
  const event = events.value.find((item) => item.id === payload.id)
  const item = items.value.find(
    (entry) => entry.event?.id === payload.id && entry.occurrenceDate === payload.occurrenceDate,
  )
  if (!event || !item) return
  const duration = item.end.getTime() - item.start.getTime()
  const start = new Date(payload.date)
  start.setHours(Math.floor(payload.minute / 60), payload.minute % 60, 0, 0)
  const end = new Date(start.getTime() + duration)
  try {
    const undo = saveOccurrenceChange(event, payload.occurrenceDate, {
      start: toLocalDateTime(start),
      end: toLocalDateTime(end),
    })
    loadSchedule()
    undoAction.value = undo
    notify('Event moved', true)
    liveMessage.value = `${event.title} moved to ${start.toLocaleString()}`
  } catch (error) {
    showError(error, 'Could not move this event.')
  }
}

function resizeEvent(payload: { item: ScheduleItem; end: Date }) {
  const event = payload.item.event
  if (!event) return
  try {
    const undo = saveOccurrenceChange(
      event,
      payload.item.occurrenceDate ?? dateKey(payload.item.start),
      {
        end: toLocalDateTime(payload.end),
      },
    )
    loadSchedule()
    undoAction.value = undo
    notify('Event resized', true)
    liveMessage.value = `${event.title} ends at ${payload.end.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`
  } catch (error) {
    showError(error, 'Could not resize this event.')
  }
}

function confirmDelete() {
  const item = pendingDeleteItem.value
  if (!item?.event) return
  try {
    if (repeatScope.value === 'this' && item.event.repeat && item.event.repeat !== 'none') {
      localData.events.update(item.event.id, {
        ...item.event,
        skippedDates: [
          ...new Set([
            ...(item.event.skippedDates ?? []),
            item.occurrenceDate ?? dateKey(item.start),
          ]),
        ],
      })
    } else {
      localData.events.delete(item.event.id)
    }
    loadSchedule()
    deleteConfirmOpen.value = false
    pendingDeleteItem.value = null
    notify(repeatScope.value === 'this' ? 'Event occurrence deleted' : 'Event deleted')
  } catch (error) {
    showError(error, 'Could not delete this event.')
  }
}

function toLocalDateTime(value: Date) {
  const local = new Date(value.getTime() - value.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 16)
}

function notify(message: string, withUndo = false) {
  clearTimeout(toastTimer)
  if (!withUndo) undoAction.value = null
  toastMessage.value = message
  toastTimer = setTimeout(() => {
    toastMessage.value = ''
    undoAction.value = null
  }, 4500)
}

function undoMove() {
  try {
    undoAction.value?.()
    undoAction.value = null
    loadSchedule()
    notify('Change undone')
  } catch (error) {
    showError(error, 'Could not undo the schedule change.')
  }
}

function dismissToast() {
  toastMessage.value = ''
  undoAction.value = null
  clearTimeout(toastTimer)
}

function showError(error: unknown, fallback: string) {
  pageError.value = error instanceof Error ? error.message : fallback
  console.error(fallback, error)
}

function handleKeyboard(event: KeyboardEvent) {
  const target = event.target
  if (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  )
    return
  if (event.altKey && target instanceof HTMLElement) {
    const button = target.closest<HTMLElement>('[data-event-id]')
    if (button && event.key.startsWith('Arrow')) {
      event.preventDefault()
      const id = Number(button.dataset.eventId)
      const occurrenceDate = button.dataset.occurrenceDate
      const item = items.value.find(
        (entry) => entry.event?.id === id && entry.occurrenceDate === occurrenceDate,
      )
      const eventRecord = events.value.find((entry) => entry.id === id)
      if (!item || !eventRecord) return
      if (event.shiftKey) {
        const end = new Date(item.end)
        end.setMinutes(
          end.getMinutes() + (event.key === 'ArrowUp' || event.key === 'ArrowRight' ? 15 : -15),
        )
        resizeEvent({ item, end })
      } else {
        const targetDate = new Date(item.start)
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          targetDate.setDate(targetDate.getDate() + (event.key === 'ArrowRight' ? 1 : -1))
          moveEvent({
            id,
            occurrenceDate: item.occurrenceDate ?? dateKey(item.start),
            date: targetDate,
            minute: targetDate.getHours() * 60 + targetDate.getMinutes(),
          })
        } else {
          const minute =
            item.start.getHours() * 60 +
            item.start.getMinutes() +
            (event.key === 'ArrowUp' ? -15 : 15)
          moveEvent({
            id,
            occurrenceDate: item.occurrenceDate ?? dateKey(item.start),
            date: targetDate,
            minute,
          })
        }
      }
    }
    return
  }
  if (event.key.toLocaleLowerCase() === 't') setDate(startOfDay(new Date()))
  else if (event.key.toLocaleLowerCase() === 'n') openCreate()
  else if (event.key.toLocaleLowerCase() === 'd') setView('day')
  else if (event.key.toLocaleLowerCase() === 'w') setView('week')
  else if (event.key.toLocaleLowerCase() === 'm') setView('month')
  else if (event.key === 'ArrowLeft') move(-1)
  else if (event.key === 'ArrowRight') move(1)
}

function handleResize() {
  isMobile.value = mobileQuery?.matches ?? false
}

function handleCreateQuery() {
  if (route.query.create !== '1') return
  if (typeof route.query.date === 'string') setDate(parseDateKey(route.query.date))
  if (queryCourseId.value) setDate(date.value)
  openCreate()
  const query = { ...route.query }
  delete query.create
  void router.replace({ query })
}

watch([date, view], syncUrl)
watch(view, (value) => localStorage.setItem('hmns:schedule:view', value))
watch(() => route.query.create, handleCreateQuery)
watch(() => [route.query.date, route.query.view], syncFromUrl)

onMounted(() => {
  loadSchedule()
  syncFromUrl()
  mobileQuery = window.matchMedia('(max-width: 48rem)')
  handleResize()
  mobileQuery.addEventListener('change', handleResize)
  window.addEventListener('keydown', handleKeyboard)
  if (route.query.create === '1') handleCreateQuery()
})
onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyboard)
  mobileQuery?.removeEventListener('change', handleResize)
  clearTimeout(toastTimer)
})
</script>

<style scoped>
.schedule-page {
  display: grid;
  width: 100%;
  min-width: 0;
  gap: var(--space-4);
  padding-bottom: var(--space-8);
}
.schedule-layout {
  display: grid;
  grid-template-columns: minmax(13rem, 16rem) minmax(0, 1fr);
  align-items: start;
  gap: var(--space-4);
}
.schedule-sidebar {
  position: sticky;
  top: var(--space-4);
  display: grid;
  gap: var(--space-4);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
}
.schedule-sidebar__heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  color: var(--color-text);
}
.schedule-sidebar-toggle {
  justify-self: start;
}
.schedule-main {
  display: grid;
  min-width: 0;
  gap: var(--space-3);
}
.schedule-mobile-filters {
  display: none;
}
.schedule-mobile-filters summary {
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
}
.schedule-mobile-filters__panel {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
}
@media (max-width: 63.99rem) {
  .schedule-mobile-filters[open] .schedule-mobile-filters__panel {
    position: fixed;
    z-index: 51;
    right: var(--space-3);
    bottom: calc(4.25rem + env(safe-area-inset-bottom) + var(--space-3));
    left: var(--space-3);
    max-height: calc(75dvh - 4.25rem - env(safe-area-inset-bottom));
    overflow: auto;
    overscroll-behavior: contain;
    box-shadow: var(--shadow-popover);
  }
}
.schedule-empty-message {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin: 0;
  padding: var(--space-3);
  border-radius: var(--radius-control);
  background: var(--color-accent-soft);
  color: var(--color-text-secondary);
}
.schedule-error {
  margin: 0;
  color: var(--color-danger);
}
.schedule-toast {
  position: fixed;
  right: var(--space-6);
  bottom: var(--space-6);
  z-index: 20;
  display: flex;
  align-items: center;
  gap: var(--space-2);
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
.repeat-choice {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-2);
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  clip-path: inset(50%);
  white-space: nowrap;
}
.schedule-page :focus-visible {
  outline: 3px solid var(--color-accent);
  outline-offset: 2px;
}
@media (max-width: 63.99rem) {
  .schedule-toast {
    right: var(--space-3);
    bottom: calc(4.25rem + env(safe-area-inset-bottom) + var(--space-3));
    left: var(--space-3);
    justify-content: space-between;
  }
}
.schedule-slide-next-enter-active,
.schedule-slide-next-leave-active,
.schedule-slide-prev-enter-active,
.schedule-slide-prev-leave-active {
  transition:
    opacity var(--duration-fast) ease,
    transform var(--duration-fast) ease;
}
.schedule-slide-next-enter-from {
  transform: translateX(var(--space-3));
  opacity: 0;
}
.schedule-slide-next-leave-to {
  transform: translateX(calc(var(--space-3) * -1));
  opacity: 0;
}
.schedule-slide-prev-enter-from {
  transform: translateX(calc(var(--space-3) * -1));
  opacity: 0;
}
.schedule-slide-prev-leave-to {
  transform: translateX(var(--space-3));
  opacity: 0;
}
@media (max-width: 63.99rem) {
  .schedule-layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .schedule-sidebar {
    display: none;
  }
  .schedule-mobile-filters {
    display: block;
  }
}
@media (max-width: 48rem) {
  .schedule-toast {
    right: var(--space-3);
    bottom: calc(4.25rem + env(safe-area-inset-bottom) + var(--space-3));
    left: var(--space-3);
    justify-content: space-between;
  }
}
@media (prefers-reduced-motion: reduce) {
  .schedule-toast-enter-active,
  .schedule-toast-leave-active,
  .schedule-slide-next-enter-active,
  .schedule-slide-next-leave-active,
  .schedule-slide-prev-enter-active,
  .schedule-slide-prev-leave-active {
    transition: none;
  }
  .schedule-toast-enter-from,
  .schedule-toast-leave-to,
  .schedule-slide-next-enter-from,
  .schedule-slide-next-leave-to,
  .schedule-slide-prev-enter-from,
  .schedule-slide-prev-leave-to {
    transform: none;
  }
}
</style>
