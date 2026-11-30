import { describe, expect, it } from 'vitest'
import {
  expandRepeatingEvents,
  layoutOverlaps,
  navigateDate,
  parseDateKey,
  type ScheduleItem,
} from '../useSchedule'

describe('schedule calendar helpers', () => {
  it('expands a weekly event only within the visible range', () => {
    const event = {
      id: 1,
      title: 'Study group',
      start: '2026-11-02T10:00:00',
      end: '2026-11-02T11:00:00',
      repeat: 'weekly' as const,
      skippedDates: ['2026-11-16'],
    }

    const expanded = expandRepeatingEvents([event], new Date(2026, 10, 1), new Date(2026, 10, 30))

    expect(expanded.map((item) => item.start.getDate())).toEqual([2, 9, 23])
  })

  it('places overlapping timed events in distinct columns and marks conflicts', () => {
    const start = new Date(2026, 10, 30, 10)
    const items: ScheduleItem[] = [
      {
        key: 'first',
        kind: 'event',
        title: 'First',
        start,
        end: new Date(2026, 10, 30, 11),
        column: 0,
        columns: 1,
        conflict: false,
      },
      {
        key: 'second',
        kind: 'event',
        title: 'Second',
        start: new Date(2026, 10, 30, 10, 30),
        end: new Date(2026, 10, 30, 11, 30),
        column: 0,
        columns: 1,
        conflict: false,
      },
    ]

    const arranged = layoutOverlaps(items)

    expect(arranged.map((item) => item.column)).toEqual([0, 1])
    expect(arranged.every((item) => item.columns === 2 && item.conflict)).toBe(true)
  })

  it('navigates by the active view and safely falls back for invalid date query values', () => {
    const date = parseDateKey('2026-11-30')

    expect(navigateDate(date, 'day', 1)).toEqual(new Date(2026, 11, 1))
    expect(navigateDate(date, 'week', 1)).toEqual(new Date(2026, 11, 7))
    expect(navigateDate(date, 'month', 1)).toEqual(new Date(2026, 11, 1))
    expect(parseDateKey('not-a-date', new Date(2026, 11, 5))).toEqual(new Date(2026, 11, 5))
  })
})
