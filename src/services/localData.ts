interface Identified {
  id: number
}

export interface Task extends Identified {
  text: string
  done: boolean
  createdAt: string
}

export interface Assignment extends Identified {
  title: string
  course: string
  dueDate: string
  status: string
}

export interface CalendarEvent extends Identified {
  title: string
  start: string
  end: string
  course?: string
  content?: string
}

export interface Resource extends Identified {
  name: string
  data: string
  url: string
  size?: number
  uploadedAt?: string
}

export interface Note extends Identified {
  title: string
  content: string
}

export interface Course extends Identified {
  title: string
  instructor: string
  progress: number
  category: string
  status: CourseStatus
}

export type CourseStatus = 'active' | 'completed' | 'archived'

interface User extends Identified {
  name: string
  studentId: string
  email: string
  passwordHash: string
}

function readList<T>(key: string): T[] {
  const stored = localStorage.getItem(`hmns:${key}`)
  if (stored === null) return []

  const value: unknown = JSON.parse(stored)
  if (!Array.isArray(value)) {
    throw new Error(`Saved ${key} data is invalid.`)
  }
  return value as T[]
}

function writeList<T>(key: string, value: T[]) {
  localStorage.setItem(`hmns:${key}`, JSON.stringify(value))
}

function nextId(items: Identified[]) {
  return items.reduce((largest, item) => Math.max(largest, item.id), 0) + 1
}

function addItem<T extends Identified>(key: string, item: Omit<T, 'id'>): T {
  const items = readList<T>(key)
  const created = { ...item, id: nextId(items) } as T
  writeList(key, [...items, created])
  return created
}

function updateItem<T extends Identified>(key: string, id: number, patch: Partial<T>) {
  const items = readList<T>(key)
  const updated = items.map((item) => (item.id === id ? { ...item, ...patch } : item))
  writeList(key, updated)
  return updated.find((item) => item.id === id)
}

function deleteItem<T extends Identified>(key: string, id: number) {
  writeList(
    key,
    readList<T>(key).filter((item) => item.id !== id),
  )
}

function isCourseStatus(value: unknown): value is CourseStatus {
  return value === 'active' || value === 'completed' || value === 'archived'
}

export const localData = {
  tasks: {
    list: () => readList<Task>('tasks').sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    add: (text: string) =>
      addItem<Task>('tasks', { text, done: false, createdAt: new Date().toISOString() }),
    update: (id: number, done: boolean) => updateItem<Task>('tasks', id, { done }),
    delete: (id: number) => deleteItem<Task>('tasks', id),
  },
  assignments: {
    list: () =>
      readList<Assignment>('assignments').sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    add: (assignment: Omit<Assignment, 'id'>) => addItem<Assignment>('assignments', assignment),
    update: (id: number, assignment: Omit<Assignment, 'id'>) =>
      updateItem<Assignment>('assignments', id, assignment),
    delete: (id: number) => deleteItem<Assignment>('assignments', id),
  },
  events: {
    list: () => readList<CalendarEvent>('events'),
    add: (event: Omit<CalendarEvent, 'id'>) => addItem<CalendarEvent>('events', event),
    update: (id: number, event: Omit<CalendarEvent, 'id'>) =>
      updateItem<CalendarEvent>('events', id, event),
    delete: (id: number) => deleteItem<CalendarEvent>('events', id),
  },
  resources: {
    list: () =>
      readList<Omit<Resource, 'url'>>('resources').map((resource) => ({
        ...resource,
        url: resource.data,
      })),
    add: (
      name: string,
      data: string,
      metadata: Pick<Resource, 'size' | 'uploadedAt'> = {},
    ) => addItem<Omit<Resource, 'url'>>('resources', { name, data, ...metadata }),
    delete: (id: number) => deleteItem<Omit<Resource, 'url'>>('resources', id),
  },
  notes: {
    list: () => readList<Note>('notes'),
    add: (note: Omit<Note, 'id'>) => addItem<Note>('notes', note),
    update: (id: number, note: Omit<Note, 'id'>) => updateItem<Note>('notes', id, note),
    delete: (id: number) => deleteItem<Note>('notes', id),
  },
  courses: {
    list: () =>
      readList<Course>('courses')
        .map((course) => ({
          ...course,
          category:
            typeof course.category === 'string' && course.category.trim()
              ? course.category
              : 'Uncategorized',
          status: isCourseStatus(course.status) ? course.status : 'active',
        }))
        .sort((a, b) => b.id - a.id),
    add: (course: Omit<Course, 'id'>) => addItem<Course>('courses', course),
    update: (id: number, course: Omit<Course, 'id'>) => updateItem<Course>('courses', id, course),
    delete: (id: number) => deleteItem<Course>('courses', id),
  },
}

async function hashPassword(password: string) {
  const bytes = new TextEncoder().encode(password)
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export async function registerUser(user: Omit<User, 'id' | 'passwordHash'> & { password: string }) {
  const users = readList<User>('users')
  const email = user.email.trim().toLowerCase()
  if (users.some((existing) => existing.email === email)) {
    throw new Error('An account with this email already exists.')
  }

  const created: User = {
    id: nextId(users),
    name: user.name.trim(),
    studentId: user.studentId.trim(),
    email,
    passwordHash: await hashPassword(user.password),
  }
  writeList('users', [...users, created])
}

export async function authenticateUser(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase()
  const user = readList<User>('users').find((item) => item.email === normalizedEmail)
  return user !== undefined && user.passwordHash === (await hashPassword(password))
}
