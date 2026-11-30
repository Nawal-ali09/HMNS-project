import { describe, expect, it } from 'vitest'
import { remainingMilliseconds, type FocusTimerState } from '@/composables/useFocusTimer'

describe('focus timer timestamp countdown', () => {
  it('derives remaining time from start timestamp and duration', () => {
    const state: FocusTimerState = {
      status: 'running',
      durationMinutes: 25,
      startedAt: 1_000_000,
    }

    expect(remainingMilliseconds(state, 1_300_000)).toBe(1_200_000)
    expect(remainingMilliseconds(state, 3_000_000)).toBe(0)
  })

  it('uses the resumed deadline without changing the original session start', () => {
    const state: FocusTimerState = {
      status: 'running',
      durationMinutes: 25,
      startedAt: 1_000_000,
      endsAt: 5_800_000,
    }

    expect(remainingMilliseconds(state, 5_500_000)).toBe(300_000)
  })

  it('uses the saved remaining duration while paused', () => {
    const state: FocusTimerState = {
      status: 'paused',
      durationMinutes: 25,
      startedAt: 1_000_000,
      pausedRemainingMs: 480_000,
    }

    expect(remainingMilliseconds(state, 9_000_000)).toBe(480_000)
  })
})
