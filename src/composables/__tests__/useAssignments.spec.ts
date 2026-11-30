import { describe, expect, it } from 'vitest'
import {
  assignmentUrgencyGroup,
  isAssignmentDueThisWeek,
  isAssignmentOverdue,
  parseDueDateShortcut,
  sortAssignments,
} from '@/composables/useAssignments'
import type { Assignment } from '@/services/localData'

const now = new Date(2026, 10, 30, 12, 0)
const item = (id: number, patch: Partial<Assignment> = {}): Assignment => ({
  id,
  title: `Assignment ${id}`,
  course: 'Biology',
  dueDate: '',
  status: 'Pending',
  ...patch,
})

describe('useAssignments helpers', () => {
  it('parses date shortcuts from titles into local due dates', () => {
    expect(parseDueDateShortcut('Biology essay tomorrow', now)).toEqual({
      dueDate: '2026-12-01',
      title: 'Biology essay',
      label: 'Tue, Dec 1',
    })
    expect(parseDueDateShortcut('Lab report Fri', now)?.dueDate).toBe('2026-12-04')
    expect(parseDueDateShortcut('Read chapter dec 5', now)?.dueDate).toBe('2026-12-05')
    expect(parseDueDateShortcut('No date phrase', now)).toBeNull()
  })

  it('groups assignments by urgency and excludes completed items from overdue', () => {
    expect(assignmentUrgencyGroup(item(1, { dueDate: '2026-11-29' }), now)).toBe('overdue')
    expect(assignmentUrgencyGroup(item(2, { dueDate: '2026-11-30' }), now)).toBe('today')
    expect(assignmentUrgencyGroup(item(3, { dueDate: '2026-12-01' }), now)).toBe('tomorrow')
    expect(assignmentUrgencyGroup(item(4, { dueDate: '2026-12-04' }), now)).toBe('week')
    expect(assignmentUrgencyGroup(item(5, { dueDate: '2026-12-09' }), now)).toBe('later')
    expect(assignmentUrgencyGroup(item(6), now)).toBe('no-date')
    expect(
      assignmentUrgencyGroup(item(7, { dueDate: '2026-11-29', status: 'Submitted' }), now),
    ).toBe('done')
    expect(
      isAssignmentDueThisWeek(item(8, { dueDate: '2026-12-07' }), new Date(2026, 11, 6, 12)),
    ).toBe(false)
  })

  it('computes overdue from due time and sorts by due date, priority, course, and recency', () => {
    expect(isAssignmentOverdue(item(1, { dueDate: '2026-11-30T08:00' }), now)).toBe(true)
    expect(isAssignmentOverdue(item(2, { dueDate: '2026-11-29', status: 'Graded' }), now)).toBe(
      false,
    )
    const assignments = [
      item(1, { course: 'Zoology', dueDate: '2026-12-03', priority: 'low' }),
      item(2, { course: 'Biology', dueDate: '2026-12-02', priority: 'high' }),
      item(3, { course: 'Chemistry', dueDate: '', priority: 'medium' }),
    ]
    expect(sortAssignments(assignments, 'due', now).map(({ id }) => id)).toEqual([2, 1, 3])
    expect(sortAssignments(assignments, 'priority', now).map(({ id }) => id)).toEqual([2, 3, 1])
    expect(sortAssignments(assignments, 'course', now).map(({ id }) => id)).toEqual([2, 3, 1])
    expect(sortAssignments(assignments, 'recent', now).map(({ id }) => id)).toEqual([3, 2, 1])
  })
})
