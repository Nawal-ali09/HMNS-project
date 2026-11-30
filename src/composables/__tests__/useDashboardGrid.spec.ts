import { describe, expect, it } from 'vitest'
import {
  GRID_LAYOUT_VERSION,
  clampDashboardGridItem,
  dashboardGridSpec,
  dashboardGridOverlap,
  placeDashboardGridItem,
  recordDashboardGridChange,
  redoDashboardGridChange,
  restoreDashboardGridLayouts,
  undoDashboardGridChange,
  type DashboardGridHistory,
  type DashboardGridItem,
} from '@/composables/useDashboardGrid'

const task: DashboardGridItem = { id: 'tasks', x: 0, y: 0, w: 6, h: 4 }
const assignment: DashboardGridItem = { id: 'assignments', x: 6, y: 0, w: 6, h: 4 }
const study: DashboardGridItem = { id: 'study', x: 0, y: 4, w: 6, h: 7 }

describe('dashboard grid layout', () => {
  it('pushes cards below a dropped card without overlapping', () => {
    const result = placeDashboardGridItem(
      [task, assignment, study],
      'tasks',
      { x: 6, y: 0, w: 6, h: 4 },
      'desktop',
    )
    const movedAssignment = result.find((item) => item.id === 'assignments')

    expect(result.find((item) => item.id === 'tasks')).toMatchObject({ x: 6, y: 0 })
    expect(movedAssignment?.y).toBeGreaterThanOrEqual(4)
    expect(
      result.every((item, index) =>
        result.slice(index + 1).every((other) => !dashboardGridOverlap(item, other)),
      ),
    ).toBe(true)
  })

  it('clamps a card to its breakpoint-specific minimum and maximum', () => {
    const clamped = clampDashboardGridItem({ ...task, x: 100, y: -2, w: 100, h: 100 }, 'desktop')
    const spec = dashboardGridSpec('tasks', 'desktop')

    expect(clamped).toMatchObject({
      x: 6,
      y: 0,
      w: spec.maxW,
      h: spec.maxH,
    })
    expect(clampDashboardGridItem({ ...task, w: 0, h: 0 }, 'desktop')).toMatchObject({
      w: spec.minW,
      h: spec.minH,
    })
  })

  it('reserves enough height for the mobile task list', () => {
    const mobileTask = clampDashboardGridItem({ ...task, w: 1, h: 4 }, 'mobile')
    const mobileHero = clampDashboardGridItem(
      { ...task, id: 'hero', w: 1, h: 2 },
      'mobile',
    )
    const mobileLayout = restoreDashboardGridLayouts(null).mobile

    expect(mobileTask.h).toBe(6)
    expect(mobileHero.h).toBe(3)
    expect(
      mobileLayout.every((item, index) =>
        mobileLayout
          .slice(index + 1)
          .every((other) => item.hidden || other.hidden || !dashboardGridOverlap(item, other)),
      ),
    ).toBe(true)
  })

  it('falls back per breakpoint and adds cards missing from saved layouts', () => {
    const layouts = restoreDashboardGridLayouts({
      version: GRID_LAYOUT_VERSION,
      layouts: {
        desktop: [{ id: 'tasks', x: 'bad', y: 0, w: 6, h: 4 }],
      },
    })

    expect(layouts.desktop.some((item) => item.id === 'tasks')).toBe(true)
    expect(layouts.desktop).toHaveLength(11)
    expect(layouts.tablet).toHaveLength(11)
    expect(layouts.mobile.every((item) => item.w === 1)).toBe(true)
    const defaults = restoreDashboardGridLayouts(null)
    expect(
      defaults.desktop.every((item, index) =>
        defaults.desktop
          .slice(index + 1)
          .every((other) => item.hidden || other.hidden || !dashboardGridOverlap(item, other)),
      ),
    ).toBe(true)
    const overlapping = restoreDashboardGridLayouts({
      version: GRID_LAYOUT_VERSION,
      layouts: {
        desktop: [task, { id: 'study', x: 0, y: 0, w: 6, h: 7 }],
      },
    })
    expect(overlapping.desktop).toEqual(defaults.desktop)
    expect(restoreDashboardGridLayouts({ version: GRID_LAYOUT_VERSION - 1 }).desktop).toEqual(
      defaults.desktop,
    )
  })

  it('undoes and redoes changes through the bounded history helpers', () => {
    const before = [task]
    const after = [{ ...task, x: 3 }]
    const history: DashboardGridHistory = { past: [], future: [] }
    const changed = recordDashboardGridChange(history, before, after)
    const undone = undoDashboardGridChange(changed)
    const redone = undone && redoDashboardGridChange(undone.history)

    expect(undone?.layout).toEqual(before)
    expect(redone?.layout).toEqual(after)
    expect(redone?.history.future).toEqual([])
  })
})
