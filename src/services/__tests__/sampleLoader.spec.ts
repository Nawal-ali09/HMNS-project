import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { localData } from '@/services/localData'
import { clearSampleData, loadSampleData, sampleDataExists } from '@/services/sampleLoader'

describe('sampleLoader', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  beforeEach(() => {
    localStorage.clear()
    clearSampleData()
  })

  it('links all sample records to existing sample courses and avoids duplicates', () => {
    const firstLoad = loadSampleData()
    const sampleCourses = localData.courses.list().filter((course) => course.sample)
    const courseIds = new Set(sampleCourses.map((course) => course.id))
    const coursesByTitle = new Map(sampleCourses.map((course) => [course.id, course.title]))
    const sampleAssignments = localData.assignments.list().filter((item) => item.sample)
    const sampleNotes = localData.notes.list().filter((item) => item.sample)
    const sampleEvents = localData.events.list().filter((item) => item.sample)
    const sampleSessions = localData.studySessions.list().filter((item) => item.sample)
    const sampleResources = localData.resources.list().filter((item) => item.sample)

    expect(firstLoad.status).toBe('loaded')
    expect(sampleAssignments).toHaveLength(8)
    expect(sampleAssignments).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ status: 'pending', course: 'Data Structures & Algorithms' }),
        expect.objectContaining({ status: 'graded', grade: '18/20' }),
        expect.objectContaining({ status: 'submitted' }),
      ]),
    )
    expect(
      sampleAssignments.every(
        (assignment) =>
          assignment.courseId !== undefined &&
          courseIds.has(assignment.courseId) &&
          coursesByTitle.get(assignment.courseId) === assignment.course,
      ),
    ).toBe(true)
    expect(
      sampleNotes.every((note) => note.courseId !== undefined && courseIds.has(note.courseId)),
    ).toBe(true)
    expect(
      sampleEvents
        .filter((event) => event.courseId !== undefined)
        .every((event) => courseIds.has(event.courseId!)),
    ).toBe(true)
    expect(
      sampleSessions.every(
        (session) => session.courseId !== undefined && courseIds.has(session.courseId),
      ),
    ).toBe(true)
    expect(
      sampleResources.every(
        (resource) => resource.courseId !== undefined && courseIds.has(resource.courseId),
      ),
    ).toBe(true)
    for (const resource of sampleResources) {
      const pdf = atob(resource.data.slice(resource.data.indexOf(',') + 1))
      expect(pdf.startsWith('%PDF-1.4')).toBe(true)
      expect(pdf).toContain(resource.name)
      expect(pdf).toContain('/Count 1')
      const startXref = Number(pdf.match(/startxref\n(\d+)\n%%EOF/)?.[1])
      expect(pdf.slice(startXref, startXref + 4)).toBe('xref')
      const objectOffsets = [...pdf.matchAll(/^(\d{10}) 00000 n $/gm)].map((match) =>
        Number(match[1]),
      )
      expect(
        objectOffsets.every((offset, index) => pdf.slice(offset).startsWith(`${index + 1} 0 obj`)),
      ).toBe(true)
      expect(pdf.endsWith('%%EOF\n')).toBe(true)
    }

    const sampleCount =
      sampleCourses.length +
      sampleAssignments.length +
      sampleNotes.length +
      localData.tasks.list().filter((item) => item.sample).length +
      sampleEvents.length +
      sampleSessions.length +
      sampleResources.length
    const secondLoad = loadSampleData()

    expect(secondLoad.status).toBe('exists')
    expect(sampleDataExists()).toBe(true)
    expect(
      localData.courses.list().filter((course) => course.sample).length +
        localData.assignments.list().filter((item) => item.sample).length +
        localData.notes.list().filter((item) => item.sample).length +
        localData.tasks.list().filter((item) => item.sample).length +
        localData.events.list().filter((item) => item.sample).length +
        localData.studySessions.list().filter((item) => item.sample).length +
        localData.resources.list().filter((item) => item.sample).length,
    ).toBe(sampleCount)
  })

  it('removes sample items while leaving user-created records untouched', () => {
    loadSampleData()
    const course = localData.courses.add({
      title: 'My course',
      instructor: 'My instructor',
      category: 'Personal',
      status: 'active',
    })
    const assignment = localData.assignments.add({
      title: 'My assignment',
      course: course.title,
      dueDate: '2026-12-10T23:59:00.000Z',
      status: 'pending',
    })
    const note = localData.notes.add({
      title: 'My note',
      content: 'Keep this',
      courseId: course.id,
    })
    const task = localData.tasks.add('My task')
    const event = localData.events.add({
      title: 'My event',
      start: '2026-12-01T10:00:00.000Z',
      end: '2026-12-01T11:00:00.000Z',
    })
    const session = localData.studySessions.add({
      date: '2026-11-30T12:00:00.000Z',
      minutes: 25,
      courseId: course.id,
    })
    const resource = localData.resources.add(
      'my-file.pdf',
      'data:application/pdf;base64,JVBERi0xLjQK',
      { courseId: course.id },
    )

    const result = clearSampleData()

    expect(result.status).toBe('removed')
    expect(sampleDataExists()).toBe(false)
    expect(localData.courses.list()).toEqual([expect.objectContaining({ id: course.id })])
    expect(localData.assignments.list()).toEqual([
      expect.objectContaining({ id: assignment.id, title: 'My assignment' }),
    ])
    expect(localData.notes.list()).toEqual([expect.objectContaining({ id: note.id })])
    expect(localData.tasks.list()).toEqual([expect.objectContaining({ id: task.id })])
    expect(localData.events.list()).toEqual([expect.objectContaining({ id: event.id })])
    expect(localData.studySessions.list()).toEqual([expect.objectContaining({ id: session.id })])
    expect(localData.resources.list()).toEqual([expect.objectContaining({ id: resource.id })])
  })

  it('rolls back partial writes and reports quota failures', () => {
    const originalSetItem = Storage.prototype.setItem
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key: string,
      value: string,
    ) {
      if (key === 'hmns:assignments') {
        throw new DOMException('Storage quota exceeded', 'QuotaExceededError')
      }
      originalSetItem.call(this, key, value)
    })

    const result = loadSampleData()

    expect(result.status).toBe('quota')
    expect(result.message).toContain('storage')
    expect(localStorage.getItem('hmns:courses')).toBeNull()
    expect(localStorage.getItem('hmns:sampleDataLoaded')).toBeNull()
    expect(sampleDataExists()).toBe(false)
  })
})
