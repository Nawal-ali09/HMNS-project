import { computed, ref, watch } from 'vue'
import {
  assignmentDueText,
  assignmentUrgencyGroup,
  isAssignmentOverdue,
  sortAssignments,
} from '@/composables/useAssignments'
import {
  addDays,
  collectScheduleItems,
  dateKey,
  startOfDay,
  type ScheduleItem,
} from '@/composables/useSchedule'
import {
  localData,
  type Assignment,
  type CalendarEvent,
  type Course,
  type Note,
  type Resource,
  type StudySession,
  type Task,
} from '@/services/localData'

export interface DashboardFocusItem {
  kind: 'assignment' | 'class' | 'event'
  title: string
  relative: string
  course?: Course
  assignment?: Assignment
  scheduleItem?: ScheduleItem
}

export interface DashboardSummaryCounts {
  classesToday: number
  assignmentsDueTomorrow: number
  tasksLeft: number
}

function localDateKey(date: Date) {
  return dateKey(date)
}

function nameForDashboard() {
  const savedName = localStorage.getItem('hmns:profileName')?.trim()
  if (savedName) return savedName
  const storedUsers = localStorage.getItem('hmns:users')
  if (storedUsers) {
    try {
      const users: unknown = JSON.parse(storedUsers)
      if (Array.isArray(users)) {
        const name = [...users]
          .reverse()
          .find(
            (user): user is { name: string } =>
              typeof user === 'object' &&
              user !== null &&
              'name' in user &&
              typeof user.name === 'string' &&
              user.name.trim().length > 0,
          )?.name
        if (name) return name.trim().split(/\s+/)[0]
      }
    } catch {
      return 'Nawal'
    }
  }
  return 'Nawal'
}

export function buildSummarySentence(counts: DashboardSummaryCounts) {
  const classes =
    counts.classesToday === 1 ? '1 class today' : `${counts.classesToday} classes today`
  const assignments =
    counts.assignmentsDueTomorrow === 1
      ? '1 assignment due tomorrow'
      : `${counts.assignmentsDueTomorrow} assignments due tomorrow`
  const tasks = counts.tasksLeft === 1 ? '1 task left' : `${counts.tasksLeft} tasks left`
  return `${classes}, ${assignments}, ${tasks}.`
}

export function selectFocusItem(
  assignments: Assignment[],
  scheduleItems: ScheduleItem[],
  courses: Course[],
  now = new Date(),
): DashboardFocusItem | null {
  const pending = assignments.filter((item) => item.status.toLocaleLowerCase() === 'pending')
  const overdue = sortAssignments(
    pending.filter((item) => isAssignmentOverdue(item, now)),
    'due',
    now,
  )[0]
  if (overdue) {
    return {
      kind: 'assignment',
      title: overdue.title,
      relative: assignmentDueText(overdue, now),
      assignment: overdue,
      course: courses.find((course) => course.title === overdue.course),
    }
  }

  const classSoon = scheduleItems
    .filter(
      (item) =>
        item.kind === 'class' &&
        item.start >= now &&
        item.start.getTime() <= now.getTime() + 2 * 60 * 60 * 1000,
    )
    .sort((a, b) => a.start.getTime() - b.start.getTime())[0]
  if (classSoon)
    return {
      kind: 'class',
      title: classSoon.title,
      relative: relativeStart(classSoon.start, now),
      course: classSoon.course,
      scheduleItem: classSoon,
    }

  const nextAssignment = sortAssignments(pending, 'due', now)[0]
  if (nextAssignment) {
    return {
      kind: 'assignment',
      title: nextAssignment.title,
      relative: assignmentDueText(nextAssignment, now),
      assignment: nextAssignment,
      course: courses.find((course) => course.title === nextAssignment.course),
    }
  }

  const nextEvent = scheduleItems
    .filter((item) => item.kind === 'event' && item.start >= now)
    .sort((a, b) => a.start.getTime() - b.start.getTime())[0]
  if (nextEvent)
    return {
      kind: 'event',
      title: nextEvent.title,
      relative: relativeStart(nextEvent.start, now),
      course: nextEvent.course,
      scheduleItem: nextEvent,
    }
  return null
}

function relativeStart(date: Date, now: Date) {
  const minutes = Math.max(0, Math.ceil((date.getTime() - now.getTime()) / 60_000))
  if (minutes < 1) return 'starting now'
  if (minutes < 60) return `in ${minutes} min`
  const hours = Math.floor(minutes / 60)
  const remaining = minutes % 60
  return remaining ? `in ${hours}h ${remaining}m` : `in ${hours}h`
}

export function calculateStudyStreak(sessions: StudySession[], now = new Date()) {
  const activeDays = new Set(
    sessions.flatMap((session) => {
      const parsed = Date.parse(session.date)
      return Number.isFinite(parsed) && session.minutes > 0 ? [localDateKey(new Date(parsed))] : []
    }),
  )
  let date = startOfDay(now)
  if (!activeDays.has(localDateKey(date))) date = addDays(date, -1)
  let streak = 0
  while (activeDays.has(localDateKey(date))) {
    streak += 1
    date = addDays(date, -1)
  }
  return streak
}

function readSetupStarted() {
  try {
    return localStorage.getItem('hmns:dashboardSetupStarted') === '1'
  } catch {
    return false
  }
}

export function useDashboard() {
  let clockInterval: number | undefined
  let initialDataEvaluated = false
  const now = ref(new Date())
  const tasks = ref<Task[]>([])
  const assignments = ref<Assignment[]>([])
  const courses = ref<Course[]>([])
  const events = ref<CalendarEvent[]>([])
  const notes = ref<Note[]>([])
  const resources = ref<Resource[]>([])
  const sessions = ref<StudySession[]>([])
  const weeklyStudy = ref<{ date: string; minutes: number }[]>([])
  const errors = ref<Record<string, string>>({})
  const displayName = ref('Nawal')
  const setupStarted = ref(readSetupStarted())

  const activeCourses = computed(() =>
    courses.value.filter((course) => course.status === 'active').slice(0, 4),
  )
  const recentNotes = computed(() =>
    [...notes.value]
      .sort((a, b) => Date.parse(b.updatedAt ?? '') - Date.parse(a.updatedAt ?? ''))
      .slice(0, 3),
  )
  const recentResources = computed(() =>
    [...resources.value]
      .sort(
        (a, b) =>
          Math.max(Date.parse(b.lastOpenedAt ?? '') || 0, Date.parse(b.uploadedAt ?? '') || 0) -
          Math.max(Date.parse(a.lastOpenedAt ?? '') || 0, Date.parse(a.uploadedAt ?? '') || 0),
      )
      .slice(0, 3),
  )
  const pendingAssignments = computed(() =>
    sortAssignments(
      assignments.value.filter((item) => item.status.toLocaleLowerCase() === 'pending'),
      'due',
      now.value,
    ).slice(0, 5),
  )
  const todayScheduleItems = computed(() => {
    const today = startOfDay(now.value)
    return collectScheduleItems(
      events.value,
      courses.value,
      assignments.value,
      today,
      addDays(today, 1),
    ).filter(
      (item) =>
        item.kind !== 'deadline' || item.assignment?.status.toLocaleLowerCase() === 'pending',
    )
  })
  const upcomingScheduleItems = computed(() => {
    const today = startOfDay(now.value)
    return collectScheduleItems(
      events.value,
      courses.value,
      assignments.value,
      today,
      addDays(today, 45),
    ).filter(
      (item) =>
        item.kind !== 'deadline' || item.assignment?.status.toLocaleLowerCase() === 'pending',
    )
  })
  const weekStart = computed(() => addDays(startOfDay(now.value), -((now.value.getDay() + 6) % 7)))
  const weekDays = computed(() =>
    Array.from({ length: 7 }, (_, index) => addDays(weekStart.value, index)),
  )
  const weekItems = computed(() =>
    collectScheduleItems(
      events.value,
      courses.value,
      assignments.value,
      weekStart.value,
      addDays(weekStart.value, 7),
    ).filter(
      (item) =>
        item.kind !== 'deadline' || item.assignment?.status.toLocaleLowerCase() === 'pending',
    ),
  )
  const focusItem = computed(() =>
    selectFocusItem(assignments.value, upcomingScheduleItems.value, courses.value, now.value),
  )
  const classesToday = computed(
    () => todayScheduleItems.value.filter((item) => item.kind === 'class').length,
  )
  const assignmentsDueTomorrow = computed(
    () =>
      assignments.value.filter(
        (item) => assignmentUrgencyGroup(item, addDays(startOfDay(now.value), 1)) === 'today',
      ).length,
  )
  const tasksLeft = computed(() => tasks.value.filter((task) => !task.done).length)
  const summarySentence = computed(() =>
    buildSummarySentence({
      classesToday: classesToday.value,
      assignmentsDueTomorrow: assignmentsDueTomorrow.value,
      tasksLeft: tasksLeft.value,
    }),
  )
  const studyStreak = computed(() => calculateStudyStreak(sessions.value, now.value))
  const weeklyMinutes = computed(() => weeklyStudy.value.reduce((sum, day) => sum + day.minutes, 0))
  const hasAnyData = computed(
    () =>
      tasks.value.length +
        assignments.value.length +
        courses.value.length +
        events.value.length +
        notes.value.length +
        resources.value.length +
        sessions.value.length >
      0,
  )
  const setupComplete = computed(
    () =>
      courses.value.length > 0 &&
      assignments.value.length > 0 &&
      notes.value.length > 0 &&
      sessions.value.length > 0,
  )
  const firstRun = computed(() => setupStarted.value && !setupComplete.value)
  function setError(key: string, cause: unknown) {
    errors.value = {
      ...errors.value,
      [key]: cause instanceof Error ? cause.message : 'Could not load this section.',
    }
  }

  function refreshTasks() {
    try {
      tasks.value = localData.tasks.list()
      delete errors.value.tasks
    } catch (cause) {
      setError('tasks', cause)
    }
  }
  function refreshAssignments() {
    try {
      assignments.value = localData.assignments.list()
      delete errors.value.assignments
    } catch (cause) {
      setError('assignments', cause)
    }
  }
  function refreshCourses() {
    try {
      courses.value = localData.courses.list()
      delete errors.value.courses
    } catch (cause) {
      setError('courses', cause)
    }
  }
  function refreshEvents() {
    try {
      events.value = localData.events.list()
      delete errors.value.timeline
      delete errors.value.week
    } catch (cause) {
      setError('timeline', cause)
      setError('week', cause)
    }
  }
  function refreshNotes() {
    try {
      notes.value = localData.notes.list()
      delete errors.value.notes
    } catch (cause) {
      setError('notes', cause)
    }
  }
  function refreshResources() {
    try {
      resources.value = localData.resources.list()
      delete errors.value.resources
    } catch (cause) {
      setError('resources', cause)
    }
  }
  function refreshSessions() {
    try {
      const end = addDays(startOfDay(now.value), 1)
      const start = addDays(end, -370)
      sessions.value = localData.studySessions.listForRange(start, end)
      weeklyStudy.value = localData.studySessions.minutesPerDayForWeek(weekStart.value)
      delete errors.value.study
      if (setupStarted.value && setupComplete.value) {
        setupStarted.value = false
        try {
          localStorage.removeItem('hmns:dashboardSetupStarted')
        } catch {
          setupStarted.value = false
        }
      }
    } catch (cause) {
      setError('study', cause)
    }
  }
  function refreshAll() {
    try {
      displayName.value = nameForDashboard()
    } catch {
      displayName.value = 'Nawal'
    }
    refreshTasks()
    refreshAssignments()
    refreshCourses()
    refreshEvents()
    refreshNotes()
    refreshResources()
    refreshSessions()
    if (!initialDataEvaluated) {
      initialDataEvaluated = true
      if (!hasAnyData.value && !Object.values(errors.value).some(Boolean)) {
        setupStarted.value = true
        try {
          localStorage.setItem('hmns:dashboardSetupStarted', '1')
        } catch {
          setupStarted.value = true
        }
      }
    }
    if (setupStarted.value && setupComplete.value) {
      setupStarted.value = false
      try {
        localStorage.removeItem('hmns:dashboardSetupStarted')
      } catch {
        setupStarted.value = false
      }
    }
  }
  function addTask(text: string) {
    const trimmed = text.trim()
    if (!trimmed) return
    try {
      const created = localData.tasks.addOrdered(trimmed, tasks.value.length)
      tasks.value = [...tasks.value, created]
      delete errors.value.tasks
    } catch (cause) {
      setError('tasks', cause)
    }
  }
  function toggleTask(id: number) {
    const task = tasks.value.find((item) => item.id === id)
    if (!task) return
    try {
      localData.tasks.update(id, !task.done)
      refreshTasks()
    } catch (cause) {
      setError('tasks', cause)
    }
  }
  function deleteTask(id: number) {
    try {
      localData.tasks.delete(id)
      refreshTasks()
    } catch (cause) {
      setError('tasks', cause)
    }
  }
  function reorderTasks(draggedId: number, beforeId?: number) {
    const ordered = [...tasks.value]
    const from = ordered.findIndex((task) => task.id === draggedId)
    if (from < 0) return
    const [dragged] = ordered.splice(from, 1)
    const to = beforeId ? ordered.findIndex((task) => task.id === beforeId) : ordered.length
    ordered.splice(to < 0 ? ordered.length : to, 0, dragged)
    try {
      ordered.forEach((task, index) => localData.tasks.updateOrder(task.id, index))
      tasks.value = ordered.map((task, index) => ({ ...task, order: index }))
      delete errors.value.tasks
    } catch (cause) {
      setError('tasks', cause)
    }
  }
  function startClock() {
    if (clockInterval !== undefined) return
    clockInterval = window.setInterval(() => {
      now.value = new Date()
    }, 60_000)
  }
  function stopClock() {
    if (clockInterval !== undefined) {
      window.clearInterval(clockInterval)
      clockInterval = undefined
    }
  }
  function retryCard(key: string) {
    if (key === 'tasks') refreshTasks()
    else if (key === 'assignments') refreshAssignments()
    else if (key === 'courses') refreshCourses()
    else if (key === 'timeline' || key === 'week') refreshEvents()
    else if (key === 'notes') refreshNotes()
    else if (key === 'resources') refreshResources()
    else if (key === 'study') refreshSessions()
  }

  watch(
    () => dateKey(now.value),
    () => {
      refreshSessions()
    },
  )

  return {
    now,
    tasks,
    assignments,
    courses,
    events,
    notes,
    resources,
    sessions,
    weeklyStudy,
    errors,
    displayName,
    activeCourses,
    recentNotes,
    recentResources,
    pendingAssignments,
    todayScheduleItems,
    upcomingScheduleItems,
    weekDays,
    weekItems,
    focusItem,
    classesToday,
    assignmentsDueTomorrow,
    tasksLeft,
    summarySentence,
    studyStreak,
    weeklyMinutes,
    hasAnyData,
    firstRun,
    refreshAll,
    refreshSessions,
    addTask,
    toggleTask,
    deleteTask,
    reorderTasks,
    startClock,
    stopClock,
    retryCard,
  }
}
