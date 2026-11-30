import { describe, expect, it } from 'vitest'
import {
  buildSummarySentence,
  calculateStudyStreak,
  selectFocusItem,
} from '@/composables/useDashboard'
import type { ScheduleItem } from '@/composables/useSchedule'
import type { Assignment, Course, StudySession } from '@/services/localData'

const now = new Date(2026, 10, 30, 10, 0)
const course: Course = {
  id: 1,
  title: 'Biology',
  instructor: 'Dr. Chen',
  category: 'Science',
  status: 'active',
}
const assignment = (id: number, dueDate: string): Assignment => ({
  id,
  title: `Assignment ${id}`,
  course: 'Biology',
  dueDate,
  status: 'Pending',
})
const scheduleItem = (key: string, kind: ScheduleItem['kind'], start: Date): ScheduleItem => ({
  key,
  kind,
  title: key,
  start,
  end: new Date(start.getTime() + 60 * 60 * 1000),
  course,
  column: 0,
  columns: 1,
  conflict: false,
})

describe('useDashboard helpers', () => {
  it('prioritizes overdue assignments, then imminent classes, then assignments and events', () => {
    const classSoon = scheduleItem('Class', 'class', new Date(2026, 10, 30, 11))
    const futureEvent = scheduleItem('Event', 'event', new Date(2026, 10, 30, 13))
    expect(
      selectFocusItem([assignment(1, '2026-11-29')], [classSoon, futureEvent], [course], now)?.kind,
    ).toBe('assignment')
    expect(selectFocusItem([], [classSoon, futureEvent], [course], now)?.title).toBe('Class')
    expect(
      selectFocusItem([assignment(2, '2026-12-02')], [futureEvent], [course], now)?.title,
    ).toBe('Assignment 2')
    expect(selectFocusItem([], [futureEvent], [course], now)?.kind).toBe('event')
  })

  it('generates a concise summary with singular and plural counts', () => {
    expect(buildSummarySentence({ classesToday: 2, assignmentsDueTomorrow: 1, tasksLeft: 3 })).toBe(
      '2 classes today, 1 assignment due tomorrow, 3 tasks left.',
    )
    expect(buildSummarySentence({ classesToday: 1, assignmentsDueTomorrow: 0, tasksLeft: 1 })).toBe(
      '1 class today, 0 assignments due tomorrow, 1 task left.',
    )
  })

  it('counts consecutive study days, allowing the streak to resume from yesterday', () => {
    const sessions: StudySession[] = [
      { id: 1, date: '2026-11-28T10:00:00.000Z', minutes: 20 },
      { id: 2, date: '2026-11-29T10:00:00.000Z', minutes: 25 },
      { id: 3, date: '2026-11-30T10:00:00.000Z', minutes: 15 },
      { id: 4, date: '2026-11-26T10:00:00.000Z', minutes: 10 },
    ]

    expect(calculateStudyStreak(sessions, now)).toBe(3)
    expect(calculateStudyStreak(sessions.slice(0, 2), now)).toBe(2)
    expect(calculateStudyStreak([], now)).toBe(0)
  })
})
