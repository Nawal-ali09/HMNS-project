import { beforeEach, describe, expect, it } from 'vitest'
import { localData } from '../localData'

describe('localData', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('persists note creation, updates, and deletion in the browser', () => {
    const note = localData.notes.add({ title: 'First note', content: 'Draft' })

    localData.notes.update(note.id, { title: 'Updated note', content: 'Saved locally' })
    expect(localData.notes.list()).toEqual([
      { id: note.id, title: 'Updated note', content: 'Saved locally' },
    ])

    localData.notes.delete(note.id)
    expect(localData.notes.list()).toEqual([])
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

    localData.resources.add('lecture.pdf', data, { size: 12, uploadedAt })

    expect(localData.resources.list()).toEqual([
      expect.objectContaining({
        name: 'lecture.pdf',
        data,
        url: data,
        size: 12,
        uploadedAt,
      }),
    ])
  })

  it('continues to list resources saved before metadata was added', () => {
    const data = 'data:application/pdf;base64,JVBERi0x'
    localStorage.setItem('hmns:resources', JSON.stringify([{ id: 1, name: 'old.pdf', data }]))

    expect(localData.resources.list()).toEqual([
      { id: 1, name: 'old.pdf', data, url: data },
    ])
  })

  it('persists course category and status fields', () => {
    const course = localData.courses.add({
      title: 'Biology',
      instructor: 'Dr. Taylor',
      progress: 25,
      category: 'Science',
      status: 'completed',
    })

    expect(localData.courses.list()).toEqual([course])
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
