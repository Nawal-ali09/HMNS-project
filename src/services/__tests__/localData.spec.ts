import { beforeEach, describe, expect, it } from 'vitest'
import { localData } from '../localData'

describe('localData', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('persists note creation, updates, and deletion in the browser', () => {
    const note = localData.notes.add({ title: 'First note', content: 'Draft', courseId: 7 })

    localData.notes.update(note.id, {
      title: 'Updated note',
      content: 'Saved locally',
      courseId: 7,
    })
    const [updated] = localData.notes.list()
    expect(updated).toEqual(
      expect.objectContaining({
        id: note.id,
        title: 'Updated note',
        content: 'Saved locally',
        courseId: 7,
        createdAt: note.createdAt,
      }),
    )
    expect(Date.parse(updated.updatedAt ?? '')).toBeGreaterThanOrEqual(
      Date.parse(note.updatedAt ?? ''),
    )

    localData.notes.delete(note.id)
    expect(localData.notes.list()).toEqual([])
  })

  it('fills missing legacy note timestamps from the available date or current time', () => {
    localStorage.setItem(
      'hmns:notes',
      JSON.stringify([
        { id: 1, title: 'Old note', content: 'Legacy', updatedAt: '2024-01-02T10:00:00.000Z' },
      ]),
    )

    const [note] = localData.notes.list()

    expect(note.createdAt).toBe('2024-01-02T10:00:00.000Z')
    expect(note.updatedAt).toBe('2024-01-02T10:00:00.000Z')
  })

  it('assigns unique task ids and persists completion state', () => {
    const first = localData.tasks.add('Read chapter')
    localData.tasks.add('Review notes')

    localData.tasks.update(first.id, true)

    expect(localData.tasks.list()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: first.id, text: 'Read chapter', done: true }),
        expect.objectContaining({ id: first.id + 1, text: 'Review notes', done: false }),
      ]),
    )
  })

  it('persists optional resource metadata and retains the data URL', () => {
    const data = 'data:application/pdf;base64,JVBERi0x'
    const uploadedAt = '2026-11-19T00:00:00.000Z'

    localData.resources.add('lecture.pdf', data, { size: 12, uploadedAt, courseId: 7 })

    expect(localData.resources.list()).toEqual([
      expect.objectContaining({
        name: 'lecture.pdf',
        data,
        url: data,
        size: 12,
        uploadedAt,
        courseId: 7,
      }),
    ])
  })

  it('continues to list resources saved before metadata was added', () => {
    const data = 'data:application/pdf;base64,JVBERi0x'
    localStorage.setItem('hmns:resources', JSON.stringify([{ id: 1, name: 'old.pdf', data }]))

    expect(localData.resources.list()).toEqual([
      expect.objectContaining({
        id: 1,
        name: 'old.pdf',
        data,
        url: data,
        size: 6,
        uploadedAt: expect.any(String),
      }),
    ])
  })

  it('updates resource metadata and reports bytes by course', () => {
    const data = 'data:application/pdf;base64,JVBERi0x'
    const resource = localData.resources.add('lecture.pdf', data, { courseId: 7 })

    localData.resources.update(resource.id, { name: 'renamed.pdf', starred: true })

    expect(localData.resources.listByCourse(7)).toEqual([
      expect.objectContaining({ id: resource.id, name: 'renamed.pdf', starred: true }),
    ])
    expect(localData.resources.totalBytesUsed()).toBe(6)
  })

  it('persists course appearance and optional meetings without progress', () => {
    const course = localData.courses.add({
      title: 'Biology',
      instructor: 'Dr. Taylor',
      category: 'Science',
      status: 'completed',
      emoji: '🧪',
      color: 'info',
      meetings: [{ day: 1, start: '09:00', end: '10:00' }],
    })

    expect(localData.courses.list()).toEqual([course])
    expect(course).not.toHaveProperty('progress')
  })

  it('loads legacy courses with safe category and status defaults', () => {
    localStorage.setItem(
      'hmns:courses',
      JSON.stringify([{ id: 1, title: 'Biology', instructor: 'Dr. Taylor', progress: 25 }]),
    )

    expect(localData.courses.list()).toEqual([
      {
        id: 1,
        title: 'Biology',
        instructor: 'Dr. Taylor',
        progress: 25,
        category: 'Uncategorized',
        status: 'active',
      },
    ])
  })
})
