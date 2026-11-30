import type {
  Assignment,
  CalendarEvent,
  Course,
  CourseColor,
  CourseMeeting,
  Note,
  Resource,
  StudySession,
  Task,
} from '@/services/localData'
import {
  sampleAssignments,
  sampleCourses,
  sampleEvents,
  sampleNotes,
  sampleResources,
  sampleStudyMinutes,
  sampleTasks,
} from '@/services/sampleData'

export const SAMPLE_DATA_MARKER_KEY = 'hmns:sampleDataLoaded'
export const SAMPLE_DATA_CHANGED_EVENT = 'hmns:sample-data-changed'
const MAX_LOCAL_STORAGE_BYTES = 5 * 1024 * 1024
let sampleBannerDismissed = false

const collectionKeys = {
  courses: 'hmns:courses',
  assignments: 'hmns:assignments',
  notes: 'hmns:notes',
  tasks: 'hmns:tasks',
  events: 'hmns:events',
  studySessions: 'hmns:studySessions',
  resources: 'hmns:resources',
} as const

type SampleRecord = { id: number; sample?: boolean }
type StoredResource = Omit<Resource, 'url'>

export type SampleDataResult =
  | { status: 'loaded'; message: string; createdCount: number }
  | { status: 'exists'; message: string }
  | { status: 'quota'; message: string }
  | { status: 'removed'; message: string; removedCount: number }
  | { status: 'none'; message: string }

const courseColors: Record<string, CourseColor> = {
  blue: 'blue',
  amber: 'warm',
  violet: 'info',
  teal: 'success',
  green: 'success',
  rose: 'danger',
  indigo: 'info',
}
const sampleWeekdays = [6, 0, 1, 2, 3, 4, 5] as const

function readCollection<T extends SampleRecord>(key: string): T[] {
  const stored = localStorage.getItem(key)
  if (stored === null) return []

  const value: unknown = JSON.parse(stored)
  if (
    !Array.isArray(value) ||
    value.some(
      (item: unknown) =>
        typeof item !== 'object' ||
        item === null ||
        !('id' in item) ||
        typeof item.id !== 'number' ||
        !Number.isSafeInteger(item.id),
    )
  ) {
    throw new Error(`Saved ${key} data is invalid.`)
  }
  return value as T[]
}

function nextId(items: SampleRecord[]) {
  return items.reduce((largest, item) => Math.max(largest, item.id), 0) + 1
}

function localDateAt(offset: number, hours: number, minutes = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  date.setHours(hours, minutes, 0, 0)
  return date
}

function dateForWeekday(weekday: number, time: string) {
  if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) {
    throw new Error(`Invalid sample weekday: ${weekday}.`)
  }
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + ((weekday - date.getDay() + 7) % 7))
  const [hours, minutes] = time.split(':').map(Number)
  date.setHours(hours, minutes, 0, 0)
  return date
}

function meetingDay(day: number): CourseMeeting['day'] {
  if (!Number.isInteger(day) || day < 0 || day > 6) {
    throw new Error(`Invalid sample meeting day: ${day}.`)
  }
  return sampleWeekdays[day]
}

function escapePdfText(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}

function createOnePagePdf(title: string) {
  const content = `BT /F1 16 Tf 50 720 Td (${escapePdfText(title)}) Tj ET`
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj',
    `5 0 obj\n<< /Length ${content.length} >>\nstream\n${content}\nendstream\nendobj`,
  ]
  let document = '%PDF-1.4\n'
  const offsets = [0]
  for (const object of objects) {
    offsets.push(document.length)
    document += `${object}\n`
  }
  const xrefOffset = document.length
  document += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  document += offsets
    .slice(1)
    .map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`)
    .join('')
  document += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  return document
}

function toBase64DataUrl(pdf: string) {
  return `data:application/pdf;base64,${btoa(pdf)}`
}

function sampleItemsExist(collections: readonly SampleRecord[][]) {
  return collections.some((items) => items.some((item) => item.sample === true))
}

function itemBytes(key: string, value: string) {
  return (key.length + value.length) * 2
}

function currentStorageBytes() {
  let total = 0
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index)
    if (key === null) continue
    const value = localStorage.getItem(key)
    if (value !== null) total += itemBytes(key, value)
  }
  return total
}

function wouldExceedStorageLimit(
  changes: Map<string, string | null>,
  originals: Map<string, string | null>,
) {
  let projected = currentStorageBytes()
  for (const [key, value] of changes) {
    const original = originals.get(key)
    if (original !== null && original !== undefined) projected -= itemBytes(key, original)
    if (value !== null) projected += itemBytes(key, value)
  }
  return projected > MAX_LOCAL_STORAGE_BYTES
}

function commitChanges(changes: Map<string, string | null>, originals: Map<string, string | null>) {
  try {
    for (const [key, value] of changes) {
      if (value === null) localStorage.removeItem(key)
      else localStorage.setItem(key, value)
    }
  } catch (error) {
    try {
      for (const [key, original] of originals) {
        if (original === null) localStorage.removeItem(key)
        else localStorage.setItem(key, original)
      }
    } catch (rollbackError) {
      const detail =
        rollbackError instanceof Error ? ` ${rollbackError.message}` : ' Storage rollback failed.'
      throw new Error(
        `Sample data could not be saved and the previous storage state could not be fully restored.${detail}`,
      )
    }
    throw error
  }
}

function isQuotaExceeded(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')
  )
}

function announceChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SAMPLE_DATA_CHANGED_EVENT))
  }
}

export function sampleDataExists() {
  return localStorage.getItem(SAMPLE_DATA_MARKER_KEY) === '1'
}

export function isSampleBannerDismissed() {
  return sampleBannerDismissed
}

export function dismissSampleBanner() {
  sampleBannerDismissed = true
}

export function loadSampleData(): SampleDataResult {
  const existing = {
    courses: readCollection<Course>(collectionKeys.courses),
    assignments: readCollection<Assignment>(collectionKeys.assignments),
    notes: readCollection<Note>(collectionKeys.notes),
    tasks: readCollection<Task>(collectionKeys.tasks),
    events: readCollection<CalendarEvent>(collectionKeys.events),
    studySessions: readCollection<StudySession>(collectionKeys.studySessions),
    resources: readCollection<StoredResource>(collectionKeys.resources),
  }

  if (sampleItemsExist(Object.values(existing))) {
    announceChange()
    return { status: 'exists', message: 'Sample data is already loaded.' }
  }

  const courseIds = new Map<string, Course>()
  const courses: Course[] = sampleCourses.map((source, index) => {
    const course: Course = {
      id: nextId(existing.courses) + index,
      title: source.title,
      instructor: source.instructor,
      category: source.category,
      status: source.status,
      emoji: source.emoji,
      color: courseColors[source.color] ?? 'accent',
      meetings: source.meetings.map((meeting) => ({
        day: meetingDay(meeting.day),
        start: meeting.start,
        end: meeting.end,
      })),
      sample: true,
    }
    courseIds.set(source.key, course)
    return course
  })

  function getCourse(key: string) {
    const course = courseIds.get(key)
    if (!course) throw new Error(`Sample data refers to an unknown course: ${key}.`)
    return course
  }

  const assignments: Assignment[] = sampleAssignments.map((source, index) => {
    const id = nextId(existing.assignments) + index
    const course = getCourse(source.course)
    return {
      id,
      title: source.title,
      course: course.title,
      courseId: course.id,
      dueDate: source.due,
      status: source.status,
      priority: source.priority,
      notes: source.notes,
      grade: 'grade' in source ? source.grade : undefined,
      checklist: source.checklist.map((text, checklistIndex) => ({
        id: `sample-${id}-${checklistIndex + 1}`,
        text,
        done: false,
      })),
      sample: true,
    }
  })

  const notes: Note[] = sampleNotes.map((source, index) => {
    const updatedAt = new Date(Date.now() - index * 60 * 60 * 1000).toISOString()
    return {
      id: nextId(existing.notes) + index,
      title: source.title,
      content: source.content,
      courseId: getCourse(source.course).id,
      pinned: 'pinned' in source ? source.pinned : false,
      createdAt: updatedAt,
      updatedAt,
      sample: true,
    }
  })

  const now = new Date()
  const tasks: Task[] = sampleTasks.map((text, index) => ({
    id: nextId(existing.tasks) + index,
    text,
    done: false,
    createdAt: now.toISOString(),
    order: existing.tasks.length + index,
    sample: true,
  }))

  const events: CalendarEvent[] = sampleEvents.map((source, index) => {
    const course = source.course === null ? undefined : getCourse(source.course)
    return {
      id: nextId(existing.events) + index,
      title: source.title,
      start: dateForWeekday(source.day, source.start).toISOString(),
      end: dateForWeekday(source.day, source.end).toISOString(),
      course: course?.title,
      courseId: course?.id,
      personal: !course,
      location: source.location,
      sample: true,
    }
  })

  const studySessions: StudySession[] = sampleStudyMinutes.flatMap((minutes, index) => {
    if (minutes === 0) return []
    return [
      {
        id: nextId(existing.studySessions) + index,
        date: localDateAt(-index, 12).toISOString(),
        minutes,
        courseId: getCourse(sampleCourses[index % sampleCourses.length].key).id,
        sample: true,
      },
    ]
  })

  const resources: StoredResource[] = sampleResources.map((source, index) => {
    const pdf = createOnePagePdf(source.title)
    const data = toBase64DataUrl(pdf)
    return {
      id: nextId(existing.resources) + index,
      name: source.title,
      data,
      size: pdf.length,
      uploadedAt: localDateAt(-index, now.getHours(), now.getMinutes()).toISOString(),
      courseId: getCourse(source.course).id,
      starred: false,
      sample: true,
    }
  })

  const nextCollections = {
    courses: [...existing.courses, ...courses],
    assignments: [...existing.assignments, ...assignments],
    notes: [...existing.notes, ...notes],
    tasks: [...existing.tasks, ...tasks],
    events: [...existing.events, ...events],
    studySessions: [...existing.studySessions, ...studySessions],
    resources: [...existing.resources, ...resources],
  }
  const originals = new Map<string, string | null>()
  const changes = new Map<string, string | null>()
  for (const [name, key] of Object.entries(collectionKeys)) {
    originals.set(key, localStorage.getItem(key))
    changes.set(key, JSON.stringify(nextCollections[name as keyof typeof nextCollections]))
  }
  originals.set(SAMPLE_DATA_MARKER_KEY, localStorage.getItem(SAMPLE_DATA_MARKER_KEY))
  changes.set(SAMPLE_DATA_MARKER_KEY, '1')

  if (wouldExceedStorageLimit(changes, originals)) {
    return {
      status: 'quota',
      message:
        'There is not enough browser storage for the sample semester. Delete some large PDFs and try again.',
    }
  }

  try {
    commitChanges(changes, originals)
  } catch (error) {
    if (isQuotaExceeded(error)) {
      return {
        status: 'quota',
        message:
          'The browser ran out of storage while adding sample data. Delete some large PDFs and try again.',
      }
    }
    throw error
  }

  sampleBannerDismissed = false
  announceChange()
  const createdCount =
    courses.length +
    assignments.length +
    notes.length +
    tasks.length +
    events.length +
    studySessions.length +
    resources.length
  return { status: 'loaded', message: 'Computer engineering sample data loaded.', createdCount }
}

export function clearSampleData(): SampleDataResult {
  const existing = {
    courses: readCollection<Course>(collectionKeys.courses),
    assignments: readCollection<Assignment>(collectionKeys.assignments),
    notes: readCollection<Note>(collectionKeys.notes),
    tasks: readCollection<Task>(collectionKeys.tasks),
    events: readCollection<CalendarEvent>(collectionKeys.events),
    studySessions: readCollection<StudySession>(collectionKeys.studySessions),
    resources: readCollection<StoredResource>(collectionKeys.resources),
  }
  const nextCollections = {
    courses: existing.courses.filter((item) => item.sample !== true),
    assignments: existing.assignments.filter((item) => item.sample !== true),
    notes: existing.notes.filter((item) => item.sample !== true),
    tasks: existing.tasks.filter((item) => item.sample !== true),
    events: existing.events.filter((item) => item.sample !== true),
    studySessions: existing.studySessions.filter((item) => item.sample !== true),
    resources: existing.resources.filter((item) => item.sample !== true),
  }
  const removedCount = Object.values(existing).reduce(
    (total, items) => total + items.filter((item) => item.sample === true).length,
    0,
  )
  const originals = new Map<string, string | null>()
  const changes = new Map<string, string | null>()
  for (const [name, key] of Object.entries(collectionKeys)) {
    const items = nextCollections[name as keyof typeof collectionKeys]
    if (items.length !== existing[name as keyof typeof existing].length) {
      originals.set(key, localStorage.getItem(key))
      changes.set(key, JSON.stringify(items))
    }
  }
  originals.set(SAMPLE_DATA_MARKER_KEY, localStorage.getItem(SAMPLE_DATA_MARKER_KEY))
  changes.set(SAMPLE_DATA_MARKER_KEY, null)

  commitChanges(changes, originals)
  sampleBannerDismissed = false
  announceChange()

  if (removedCount === 0) {
    return { status: 'none', message: 'No sample data was found to remove.' }
  }
  return {
    status: 'removed',
    message: 'Sample data removed. Your own items are still here.',
    removedCount,
  }
}
