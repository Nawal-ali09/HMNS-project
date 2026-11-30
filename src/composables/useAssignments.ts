import { computed, ref, watch } from 'vue'
import { localData, type Assignment, type Course } from '@/services/localData'

export type AssignmentStatus = 'pending' | 'submitted' | 'graded'
export type AssignmentPriority = 'low' | 'medium' | 'high'
export type AssignmentView = 'list' | 'board'
export type AssignmentSort = 'due' | 'priority' | 'course' | 'recent'
export type AssignmentGroup =
  | 'overdue'
  | 'today'
  | 'tomorrow'
  | 'week'
  | 'later'
  | 'no-date'
  | 'done'
export type AssignmentSummaryFilter = 'all' | 'overdue' | 'week' | 'pending' | 'submitted'

export const ASSIGNMENT_GROUPS: { key: AssignmentGroup; label: string }[] = [
  { key: 'overdue', label: 'Overdue' },
  { key: 'today', label: 'Today' },
  { key: 'tomorrow', label: 'Tomorrow' },
  { key: 'week', label: 'This week' },
  { key: 'later', label: 'Later' },
  { key: 'no-date', label: 'No due date' },
  { key: 'done', label: 'Done' },
]

export function normalizeAssignmentStatus(value: string): AssignmentStatus {
  const status = value.trim().toLocaleLowerCase()
  if (status === 'graded') return 'graded'
  if (status === 'submitted') return 'submitted'
  return 'pending'
}

function localDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function dateAtMidnight(value: string) {
  const key = value.split('T')[0]
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return null
  const date = new Date(`${key}T00:00:00`)
  return Number.isFinite(date.getTime()) && localDateKey(date) === key ? date : null
}

function dueTimestamp(value: string) {
  if (!value) return null
  if (value.includes('T')) {
    const time = Date.parse(value)
    return Number.isFinite(time) ? time : null
  }
  const date = dateAtMidnight(value)
  if (!date) return null
  date.setHours(23, 59, 59, 999)
  return date.getTime()
}

export function isAssignmentOverdue(assignment: Assignment, now = new Date()) {
  const due = dueTimestamp(assignment.dueDate)
  return (
    normalizeAssignmentStatus(assignment.status) === 'pending' &&
    due !== null &&
    due < now.getTime()
  )
}

function calendarDayDifference(value: string, now: Date) {
  const due = dateAtMidnight(value)
  if (!due) return null
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.round((due.getTime() - today.getTime()) / 86_400_000)
}

export function assignmentUrgencyGroup(assignment: Assignment, now = new Date()): AssignmentGroup {
  if (normalizeAssignmentStatus(assignment.status) !== 'pending') return 'done'
  if (!assignment.dueDate || !dateAtMidnight(assignment.dueDate)) return 'no-date'
  if (isAssignmentOverdue(assignment, now)) return 'overdue'
  const days = calendarDayDifference(assignment.dueDate, now)
  if (days === 0) return 'today'
  if (days === 1) return 'tomorrow'
  const daysUntilWeekEnd = 6 - ((now.getDay() + 6) % 7)
  if (days !== null && days > 1 && days <= daysUntilWeekEnd) return 'week'
  return 'later'
}

export function isAssignmentDueThisWeek(assignment: Assignment, now = new Date()) {
  if (normalizeAssignmentStatus(assignment.status) !== 'pending') return false
  const days = calendarDayDifference(assignment.dueDate, now)
  const daysUntilWeekEnd = 6 - ((now.getDay() + 6) % 7)
  return days !== null && days >= 0 && days <= daysUntilWeekEnd
}

export function assignmentDueText(assignment: Assignment, now = new Date()) {
  if (!assignment.dueDate || !dateAtMidnight(assignment.dueDate)) return 'No due date'
  const days = calendarDayDifference(assignment.dueDate, now)
  if (isAssignmentOverdue(assignment, now)) {
    const lateDays = Math.max(1, Math.abs(days ?? 0))
    return `${lateDays} ${lateDays === 1 ? 'day' : 'days'} late`
  }
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  return days !== null && days > 1 ? `In ${days} days` : 'Due soon'
}

export function assignmentDueLabel(assignment: Assignment) {
  const dueDate = dateAtMidnight(assignment.dueDate)
  if (!dueDate) return 'No due date'
  return dueDate.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function sortAssignments(
  assignments: Assignment[],
  sort: AssignmentSort = 'due',
  now = new Date(),
) {
  return [...assignments].sort((a, b) => {
    if (sort === 'priority') {
      const weights: Record<AssignmentPriority, number> = { high: 0, medium: 1, low: 2 }
      const priorityDifference = weights[a.priority ?? 'medium'] - weights[b.priority ?? 'medium']
      if (priorityDifference) return priorityDifference
    } else if (sort === 'course') {
      const courseDifference = a.course.localeCompare(b.course, undefined, { sensitivity: 'base' })
      if (courseDifference) return courseDifference
    } else if (sort === 'recent') {
      const recentDifference = b.id - a.id
      if (recentDifference) return recentDifference
    } else {
      const aDue = dueTimestamp(a.dueDate) ?? Number.MAX_SAFE_INTEGER
      const bDue = dueTimestamp(b.dueDate) ?? Number.MAX_SAFE_INTEGER
      const dueDifference = aDue - bDue
      if (dueDifference) return dueDifference
    }

    return (
      Number(isAssignmentOverdue(b, now)) - Number(isAssignmentOverdue(a, now)) ||
      a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }) ||
      a.id - b.id
    )
  })
}

export function groupAssignments(assignments: Assignment[], now = new Date()) {
  const groups = Object.fromEntries(
    ASSIGNMENT_GROUPS.map(({ key }) => [key, [] as Assignment[]]),
  ) as Record<AssignmentGroup, Assignment[]>
  for (const assignment of assignments)
    groups[assignmentUrgencyGroup(assignment, now)].push(assignment)
  return groups
}

const WEEKDAYS: Record<string, number> = {
  sun: 0,
  sunday: 0,
  mon: 1,
  monday: 1,
  tue: 2,
  tues: 2,
  tuesday: 2,
  wed: 3,
  wednesday: 3,
  thu: 4,
  thur: 4,
  thurs: 4,
  thursday: 4,
  fri: 5,
  friday: 5,
  sat: 6,
  saturday: 6,
}

const MONTHS: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
}

export interface ParsedDueShortcut {
  dueDate: string
  title: string
  label: string
}

export function parseDueDateShortcut(input: string, now = new Date()): ParsedDueShortcut | null {
  const tomorrowMatch = /\btomorrow\b/i.exec(input)
  let date: Date | null = null
  let token = ''

  if (tomorrowMatch) {
    date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
    token = tomorrowMatch[0]
  } else {
    const dayMatch = new RegExp(
      `\\b(${Object.keys(WEEKDAYS)
        .sort((a, b) => b.length - a.length)
        .join('|')})\\b`,
      'i',
    ).exec(input)
    if (dayMatch) {
      const target = WEEKDAYS[dayMatch[1].toLocaleLowerCase()]
      const difference = (target - now.getDay() + 7) % 7
      date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + difference)
      token = dayMatch[0]
    } else {
      const monthPattern = Object.keys(MONTHS)
        .sort((a, b) => b.length - a.length)
        .join('|')
      const monthFirst = new RegExp(`\\b(${monthPattern})\\s+(\\d{1,2})\\b`, 'i').exec(input)
      const dayFirst = new RegExp(`\\b(\\d{1,2})\\s+(${monthPattern})\\b`, 'i').exec(input)
      const match = monthFirst ?? dayFirst
      if (match) {
        const monthToken = monthFirst ? match[1] : match[2]
        const day = Number(monthFirst ? match[2] : match[1])
        const month = MONTHS[monthToken.toLocaleLowerCase()]
        const candidate = new Date(now.getFullYear(), month, day)
        if (candidate.getMonth() === month && candidate.getDate() === day) {
          if (localDateKey(candidate) < localDateKey(now))
            candidate.setFullYear(candidate.getFullYear() + 1)
          date = candidate
          token = match[0]
        }
      }
    }
  }

  if (!date) return null
  const title = input
    .replace(token, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
  return {
    dueDate: localDateKey(date),
    title,
    label: date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
  }
}

function normalizedCourse(course: string) {
  return course.trim().toLocaleLowerCase()
}

export function assignmentAriaLabel(assignment: Assignment) {
  const status = normalizeAssignmentStatus(assignment.status)
  const date = dateAtMidnight(assignment.dueDate)
  const due = date
    ? `due ${date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}`
    : 'no due date'
  return `${assignment.title}, ${assignment.course || 'No course'}, ${due}, ${status}, ${assignment.priority ?? 'medium'} priority`
}

export function useAssignments() {
  const assignments = ref<Assignment[]>([])
  const courses = ref<Course[]>([])
  const search = ref('')
  const statusFilter = ref<AssignmentStatus | 'all'>('all')
  const courseFilter = ref('all')
  const priorityFilter = ref<AssignmentPriority | 'all'>('all')
  const sort = ref<AssignmentSort>('due')
  const view = ref<AssignmentView>('list')
  const summaryFilter = ref<AssignmentSummaryFilter>('all')
  const savedStatus = ref('')
  const error = ref('')
  const pendingWrites = new Map<number, Assignment>()
  const timers = new Map<number, ReturnType<typeof setTimeout>>()

  const visibleAssignments = computed(() => {
    const query = search.value.trim().toLocaleLowerCase()
    const filtered = assignments.value.filter((assignment) => {
      const status = normalizeAssignmentStatus(assignment.status)
      if (query && !`${assignment.title} ${assignment.course}`.toLocaleLowerCase().includes(query))
        return false
      if (statusFilter.value !== 'all' && status !== statusFilter.value) return false
      if (
        courseFilter.value !== 'all' &&
        normalizedCourse(assignment.course) !== normalizedCourse(courseFilter.value)
      )
        return false
      if (
        priorityFilter.value !== 'all' &&
        (assignment.priority ?? 'medium') !== priorityFilter.value
      )
        return false
      if (summaryFilter.value === 'overdue' && !isAssignmentOverdue(assignment)) return false
      if (summaryFilter.value === 'week' && !isAssignmentDueThisWeek(assignment)) return false
      if (summaryFilter.value === 'pending' && status !== 'pending') return false
      if (summaryFilter.value === 'submitted' && status !== 'submitted') return false
      return true
    })
    return sortAssignments(filtered, sort.value)
  })
  const groupedAssignments = computed(() => groupAssignments(visibleAssignments.value))

  function refresh() {
    assignments.value = localData.assignments.list()
    courses.value = localData.courses.list()
    error.value = ''
  }

  function replaceItem(updated: Assignment) {
    const index = assignments.value.findIndex(({ id }) => id === updated.id)
    if (index >= 0) assignments.value[index] = updated
  }

  function persist(updated: Assignment) {
    const { id, ...payload } = updated
    const saved = localData.assignments.update(id, payload)
    if (!saved) throw new Error('This assignment is no longer available.')
    replaceItem(saved)
    savedStatus.value = 'Saved'
    return saved
  }

  function scheduleSave(updated: Assignment) {
    replaceItem(updated)
    pendingWrites.set(updated.id, updated)
    savedStatus.value = 'Saving…'
    error.value = ''
    const existing = timers.get(updated.id)
    if (existing) clearTimeout(existing)
    timers.set(
      updated.id,
      setTimeout(() => {
        timers.delete(updated.id)
        const pending = pendingWrites.get(updated.id)
        if (!pending) return
        pendingWrites.delete(updated.id)
        try {
          persist(pending)
        } catch (cause) {
          error.value = cause instanceof Error ? cause.message : 'Could not save this assignment.'
          savedStatus.value = 'Not saved'
        }
      }, 600),
    )
  }

  function flushSave(id?: number) {
    const ids = id === undefined ? [...pendingWrites.keys()] : [id]
    for (const currentId of ids) {
      const timer = timers.get(currentId)
      if (timer) clearTimeout(timer)
      timers.delete(currentId)
      const pending = pendingWrites.get(currentId)
      if (!pending) continue
      pendingWrites.delete(currentId)
      persist(pending)
    }
  }

  function update(assignment: Assignment, patch: Partial<Assignment>) {
    const current = assignments.value.find(({ id }) => id === assignment.id) ?? assignment
    const updated = { ...current, ...patch }
    if (patch.status !== undefined) {
      const nextStatus = normalizeAssignmentStatus(patch.status)
      const priorStatus = normalizeAssignmentStatus(current.status)
      updated.status =
        nextStatus === 'graded' ? 'Graded' : nextStatus === 'submitted' ? 'Submitted' : 'Pending'
      if (nextStatus === 'submitted' && priorStatus !== 'submitted')
        updated.completedAt = new Date().toISOString()
      if (nextStatus === 'pending') updated.completedAt = undefined
    }
    const timer = timers.get(updated.id)
    if (timer) clearTimeout(timer)
    timers.delete(updated.id)
    pendingWrites.delete(updated.id)
    const saved = persist(updated)
    refresh()
    return saved
  }

  function add(payload: Omit<Assignment, 'id'>) {
    const status = payload.status || 'Pending'
    const nextOrder =
      Math.max(
        -1,
        ...assignments.value
          .filter(
            (item) => normalizeAssignmentStatus(item.status) === normalizeAssignmentStatus(status),
          )
          .map((item) => item.order ?? -1),
      ) + 1
    const created = localData.assignments.add({
      ...payload,
      status,
      priority: payload.priority ?? 'medium',
      order: payload.order ?? nextOrder,
      ...(normalizeAssignmentStatus(payload.status) === 'submitted'
        ? { completedAt: payload.completedAt ?? new Date().toISOString() }
        : {}),
    })
    refresh()
    return created
  }

  function remove(assignment: Assignment) {
    const timer = timers.get(assignment.id)
    if (timer) clearTimeout(timer)
    timers.delete(assignment.id)
    pendingWrites.delete(assignment.id)
    localData.assignments.delete(assignment.id)
    assignments.value = assignments.value.filter(({ id }) => id !== assignment.id)
  }

  function setStatus(assignment: Assignment, status: AssignmentStatus, grade?: string) {
    if (status === 'graded')
      return update(assignment, { status: 'Graded', grade: grade?.trim() || undefined })
    if (status === 'submitted') return update(assignment, { status: 'Submitted', grade: undefined })
    return update(assignment, { status: 'Pending', grade: undefined })
  }

  const courseOptions = computed(() => {
    const known = courses.value.map(({ title }) => title).filter(Boolean)
    return [
      ...new Set([...known, ...assignments.value.map(({ course }) => course).filter(Boolean)]),
    ].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
  })

  const summary = computed(() => ({
    overdue: assignments.value.filter((item) => isAssignmentOverdue(item)).length,
    week: assignments.value.filter((item) => isAssignmentDueThisWeek(item)).length,
    pending: assignments.value.filter(
      (item) => normalizeAssignmentStatus(item.status) === 'pending',
    ).length,
    submitted: assignments.value.filter(
      (item) => normalizeAssignmentStatus(item.status) === 'submitted',
    ).length,
  }))

  watch(view, (next) => localStorage.setItem('hmns:assignments:view', next))

  return {
    assignments,
    courses,
    search,
    statusFilter,
    courseFilter,
    priorityFilter,
    sort,
    view,
    summaryFilter,
    savedStatus,
    error,
    visibleAssignments,
    groupedAssignments,
    courseOptions,
    summary,
    refresh,
    scheduleSave,
    flushSave,
    update,
    add,
    remove,
    setStatus,
  }
}
