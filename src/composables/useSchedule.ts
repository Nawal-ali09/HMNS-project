import { computed, ref } from 'vue'
import type { Assignment, CalendarEvent, Course } from '@/services/localData'

export type ScheduleView = 'day' | 'week' | 'month'
export type ScheduleFilter = 'classes' | 'events' | 'personal' | 'deadlines' | `course:${number}`

export interface ScheduleItem {
  key: string
  kind: 'event' | 'class' | 'deadline'
  title: string
  start: Date
  end: Date
  course?: Course
  event?: CalendarEvent
  assignment?: Assignment
  occurrenceDate?: string
  allDay?: boolean
  column: number
  columns: number
  conflict: boolean
}

export function parseDateKey(value: unknown, fallback = new Date()) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return startOfDay(fallback)
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? date
    : startOfDay(fallback)
}

export function startOfDay(date: Date) {
  const result = new Date(date)
  result.setHours(0, 0, 0, 0)
  return result
}

export function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function addDays(date: Date, amount: number) {
  const result = new Date(date)
  result.setDate(result.getDate() + amount)
  return result
}

export function rangeForDate(date: Date, view: ScheduleView) {
  const day = startOfDay(date)
  if (view === 'day') return [day]
  if (view === 'week') {
    const monday = addDays(day, -((day.getDay() + 6) % 7))
    return Array.from({ length: 7 }, (_, index) => addDays(monday, index))
  }
  const first = new Date(day.getFullYear(), day.getMonth(), 1)
  const monday = addDays(first, -((first.getDay() + 6) % 7))
  return Array.from({ length: 42 }, (_, index) => addDays(monday, index))
}

export function navigateDate(date: Date, view: ScheduleView, direction: number) {
  if (view === 'day') return addDays(date, direction)
  if (view === 'week') return addDays(date, direction * 7)
  return new Date(date.getFullYear(), date.getMonth() + direction, 1)
}

function localDateTime(date: Date, time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  const result = startOfDay(date)
  result.setHours(hours || 0, minutes || 0, 0, 0)
  return result
}

export function expandRepeatingEvents(
  events: CalendarEvent[],
  rangeStart: Date,
  rangeEnd: Date,
): ScheduleItem[] {
  const result: ScheduleItem[] = []
  for (const event of events) {
    const start = new Date(event.start)
    const end = new Date(event.end)
    if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start)
      continue
    const duration = end.getTime() - start.getTime()
    const period = event.repeat === 'daily' ? 1 : event.repeat === 'weekly' ? 7 : 0
    let occurrence = new Date(start)
    if (period && occurrence < rangeStart) {
      const startDay = startOfDay(start)
      const firstDay = startOfDay(rangeStart)
      const days = Math.floor(
        (Date.UTC(firstDay.getFullYear(), firstDay.getMonth(), firstDay.getDate()) -
          Date.UTC(startDay.getFullYear(), startDay.getMonth(), startDay.getDate())) /
          86_400_000,
      )
      occurrence = addDays(start, Math.max(0, Math.floor(days / period) * period))
      while (occurrence < rangeStart) occurrence = addDays(occurrence, period)
    }
    while (occurrence < rangeEnd && (!period || occurrence.getTime() <= rangeEnd.getTime())) {
      const occurrenceKey = dateKey(occurrence)
      if (!(event.skippedDates ?? []).includes(occurrenceKey) && occurrence >= rangeStart) {
        result.push({
          key: `${event.id}:${occurrenceKey}`,
          kind: 'event',
          title: event.title,
          start: occurrence,
          end: new Date(occurrence.getTime() + duration),
          event,
          occurrenceDate: occurrenceKey,
          column: 0,
          columns: 1,
          conflict: false,
        })
      }
      if (!period) break
      occurrence = addDays(occurrence, period)
    }
  }
  return result
}

export function layoutOverlaps(items: ScheduleItem[]) {
  const allDay = items.filter((item) => item.allDay)
  const sorted = items
    .filter((item) => !item.allDay)
    .sort((a, b) => a.start.getTime() - b.start.getTime() || b.end.getTime() - a.end.getTime())
  const clusters: ScheduleItem[][] = []
  let cluster: ScheduleItem[] = []
  let clusterEnd = 0
  for (const item of sorted) {
    if (cluster.length && item.start.getTime() >= clusterEnd) {
      clusters.push(cluster)
      cluster = []
      clusterEnd = 0
    }
    cluster.push(item)
    clusterEnd = Math.max(clusterEnd, item.end.getTime())
  }
  if (cluster.length) clusters.push(cluster)

  for (const group of clusters) {
    const columns: number[] = []
    for (const item of group) {
      const column = columns.findIndex((end) => end <= item.start.getTime())
      if (column < 0) {
        item.column = columns.length
        columns.push(item.end.getTime())
      } else {
        item.column = column
        columns[column] = item.end.getTime()
      }
    }
    const count = columns.length
    for (const item of group) {
      item.columns = count
      item.conflict = group.some(
        (other) =>
          item !== other &&
          other.kind === 'event' &&
          item.kind === 'event' &&
          item.start < other.end &&
          other.start < item.end,
      )
    }
  }
  for (const item of allDay) {
    item.column = 0
    item.columns = 1
    item.conflict = false
  }
  return [...sorted, ...allDay].sort((a, b) => a.start.getTime() - b.start.getTime())
}

export function collectScheduleItems(
  events: CalendarEvent[],
  courses: Course[],
  assignments: Assignment[],
  rangeStart: Date,
  rangeEnd: Date,
) {
  const range: Date[] = []
  for (let day = startOfDay(rangeStart); day < rangeEnd; day = addDays(day, 1)) range.push(day)
  const datedEvents: ScheduleItem[] = expandRepeatingEvents(events, rangeStart, rangeEnd).map(
    (item) => ({
      ...item,
      course: item.event?.courseId
        ? courses.find((course) => course.id === item.event?.courseId)
        : courses.find((course) => course.title === item.event?.course),
    }),
  )
  const meetings: ScheduleItem[] = []
  for (const course of courses) {
    for (const meeting of course.meetings ?? []) {
      for (const day of range) {
        if ((day.getDay() + 6) % 7 !== meeting.day) continue
        const start = localDateTime(day, meeting.start)
        const end = localDateTime(day, meeting.end)
        if (end > start) {
          meetings.push({
            key: `class:${course.id}:${dateKey(day)}:${meeting.start}`,
            kind: 'class',
            title: course.title,
            start,
            end,
            course,
            occurrenceDate: dateKey(day),
            column: 0,
            columns: 1,
            conflict: false,
          })
        }
      }
    }
  }
  const deadlines: ScheduleItem[] = assignments
    .filter((assignment) => assignment.status.toLocaleLowerCase() !== 'graded')
    .flatMap((assignment) => {
      const dueDate = assignment.dueDate.split('T')[0]
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) return []
      const day = parseDateKey(dueDate)
      if (day < rangeStart || day >= rangeEnd) return []
      return [
        {
          key: `deadline:${assignment.id}:${dueDate}`,
          kind: 'deadline' as const,
          title: assignment.title,
          start: day,
          end: addDays(day, 1),
          course: courses.find((course) => course.title === assignment.course),
          assignment,
          allDay: true,
          column: 0,
          columns: 1,
          conflict: false,
        },
      ]
    })
  return layoutOverlaps([...datedEvents, ...meetings, ...deadlines])
}

export function useSchedule() {
  const date = ref(startOfDay(new Date()))
  const view = ref<ScheduleView>('week')
  const events = ref<CalendarEvent[]>([])
  const courses = ref<Course[]>([])
  const assignments = ref<Assignment[]>([])
  const enabledFilters = ref<ScheduleFilter[]>(['classes', 'events', 'personal', 'deadlines'])
  const range = computed(() => rangeForDate(date.value, view.value))
  const rangeStart = computed(() => range.value[0])
  const rangeEnd = computed(() => addDays(range.value[range.value.length - 1], 1))

  const items = computed(() => {
    return collectScheduleItems(
      events.value,
      courses.value,
      assignments.value,
      rangeStart.value,
      rangeEnd.value,
    ).filter((item) => {
      if (item.kind === 'class')
        return (
          item.course !== undefined &&
          enabledFilters.value.includes('classes') &&
          enabledFilters.value.includes(`course:${item.course.id}`)
        )
      if (item.kind === 'deadline')
        return (
          enabledFilters.value.includes('deadlines') &&
          (!item.course || enabledFilters.value.includes(`course:${item.course.id}`))
        )
      if (item.course)
        return (
          enabledFilters.value.includes('events') &&
          enabledFilters.value.includes(`course:${item.course.id}`)
        )
      return enabledFilters.value.includes(item.event?.personal ? 'personal' : 'events')
    })
  })

  const upcoming = computed(() =>
    collectScheduleItems(
      events.value,
      courses.value,
      assignments.value,
      startOfDay(new Date()),
      addDays(startOfDay(new Date()), 45),
    )
      .filter((item) => {
        if (item.kind === 'class')
          return (
            item.course !== undefined &&
            enabledFilters.value.includes('classes') &&
            enabledFilters.value.includes(`course:${item.course.id}`)
          )
        if (item.kind === 'deadline')
          return (
            enabledFilters.value.includes('deadlines') &&
            (!item.course || enabledFilters.value.includes(`course:${item.course.id}`))
          )
        if (item.course)
          return (
            enabledFilters.value.includes('events') &&
            enabledFilters.value.includes(`course:${item.course.id}`)
          )
        return enabledFilters.value.includes(item.event?.personal ? 'personal' : 'events')
      })
      .filter((item) => item.end >= new Date())
      .sort((a, b) => a.start.getTime() - b.start.getTime())
      .slice(0, 5),
  )

  function move(direction: number) {
    date.value = navigateDate(date.value, view.value, direction)
  }

  function toggleFilter(filter: ScheduleFilter) {
    enabledFilters.value = enabledFilters.value.includes(filter)
      ? enabledFilters.value.filter((item) => item !== filter)
      : [...enabledFilters.value, filter]
  }

  return {
    date,
    view,
    events,
    courses,
    assignments,
    enabledFilters,
    range,
    rangeStart,
    rangeEnd,
    items,
    upcoming,
    move,
    toggleFilter,
  }
}
