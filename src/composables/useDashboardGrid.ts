import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import type { ComponentPublicInstance, CSSProperties } from 'vue'

export type DashboardGridBreakpoint = 'desktop' | 'tablet' | 'mobile'
export type DashboardGridCardId =
  | 'hero'
  | 'get-started'
  | 'focus'
  | 'timeline'
  | 'tasks'
  | 'assignments'
  | 'study'
  | 'week'
  | 'courses'
  | 'notes'
  | 'resources'
export type DashboardGridPreset = 'small' | 'medium' | 'large' | 'wide'
export type DashboardGridHandle = 'move' | 'resize'

export interface DashboardGridItem {
  id: DashboardGridCardId
  x: number
  y: number
  w: number
  h: number
  hidden?: boolean
}

export interface DashboardGridCardSpec {
  id: DashboardGridCardId
  label: string
  minW: number
  minH: number
  maxW: number
  maxH: number
  w: number
  h: number
}

export interface DashboardGridHistoryEntry {
  before: DashboardGridItem[]
  after: DashboardGridItem[]
}

export interface DashboardGridHistory {
  past: DashboardGridHistoryEntry[]
  future: DashboardGridHistoryEntry[]
}

export const GRID_LAYOUT_VERSION = 2
export const GRID_CARD_ORDER: DashboardGridCardId[] = [
  'hero',
  'get-started',
  'focus',
  'timeline',
  'tasks',
  'assignments',
  'study',
  'week',
  'courses',
  'notes',
  'resources',
]
export const GRID_CARD_LABELS: Record<DashboardGridCardId, string> = {
  hero: 'Today header',
  'get-started': 'Get started',
  focus: 'Up next',
  timeline: "Today's timeline",
  tasks: 'Tasks',
  assignments: 'Upcoming assignments',
  study: 'Study',
  week: 'Week at a glance',
  courses: 'Your courses',
  notes: 'Recent notes',
  resources: 'Recent resources',
}

const BASE_SPECS: Record<
  DashboardGridCardId,
  Omit<DashboardGridCardSpec, 'minW' | 'maxW' | 'w'>
> = {
  hero: { id: 'hero', label: GRID_CARD_LABELS.hero, minH: 2, maxH: 3, h: 2 },
  'get-started': {
    id: 'get-started',
    label: GRID_CARD_LABELS['get-started'],
    minH: 3,
    maxH: 6,
    h: 4,
  },
  focus: { id: 'focus', label: GRID_CARD_LABELS.focus, minH: 2, maxH: 5, h: 2 },
  timeline: { id: 'timeline', label: GRID_CARD_LABELS.timeline, minH: 3, maxH: 8, h: 4 },
  tasks: { id: 'tasks', label: GRID_CARD_LABELS.tasks, minH: 3, maxH: 8, h: 4 },
  assignments: {
    id: 'assignments',
    label: GRID_CARD_LABELS.assignments,
    minH: 3,
    maxH: 8,
    h: 4,
  },
  study: { id: 'study', label: GRID_CARD_LABELS.study, minH: 4, maxH: 10, h: 7 },
  week: { id: 'week', label: GRID_CARD_LABELS.week, minH: 2, maxH: 4, h: 3 },
  courses: { id: 'courses', label: GRID_CARD_LABELS.courses, minH: 2, maxH: 8, h: 4 },
  notes: { id: 'notes', label: GRID_CARD_LABELS.notes, minH: 3, maxH: 8, h: 4 },
  resources: { id: 'resources', label: GRID_CARD_LABELS.resources, minH: 3, maxH: 8, h: 4 },
}

const BASE_WIDTHS: Record<DashboardGridCardId, { minW: number; maxW: number; w: number }> = {
  hero: { minW: 12, maxW: 12, w: 12 },
  'get-started': { minW: 12, maxW: 12, w: 12 },
  focus: { minW: 4, maxW: 12, w: 12 },
  timeline: { minW: 4, maxW: 12, w: 12 },
  tasks: { minW: 3, maxW: 6, w: 6 },
  assignments: { minW: 3, maxW: 6, w: 6 },
  study: { minW: 4, maxW: 8, w: 6 },
  week: { minW: 6, maxW: 12, w: 6 },
  courses: { minW: 4, maxW: 12, w: 6 },
  notes: { minW: 3, maxW: 6, w: 6 },
  resources: { minW: 3, maxW: 6, w: 6 },
}

const DEFAULT_POSITIONS: Record<
  DashboardGridBreakpoint,
  Partial<Record<DashboardGridCardId, Pick<DashboardGridItem, 'x' | 'y' | 'w' | 'h'>>>
> = {
  desktop: {
    hero: { x: 0, y: 0, w: 12, h: 2 },
    focus: { x: 0, y: 2, w: 12, h: 2 },
    timeline: { x: 0, y: 4, w: 12, h: 4 },
    tasks: { x: 0, y: 8, w: 6, h: 4 },
    assignments: { x: 6, y: 8, w: 6, h: 4 },
    study: { x: 0, y: 12, w: 6, h: 7 },
    week: { x: 6, y: 12, w: 6, h: 3 },
    courses: { x: 6, y: 15, w: 6, h: 4 },
    notes: { x: 0, y: 19, w: 6, h: 4 },
    resources: { x: 6, y: 19, w: 6, h: 4 },
    'get-started': { x: 0, y: 23, w: 12, h: 4 },
  },
  tablet: {
    hero: { x: 0, y: 0, w: 6, h: 2 },
    focus: { x: 0, y: 2, w: 6, h: 2 },
    timeline: { x: 0, y: 4, w: 6, h: 4 },
    tasks: { x: 0, y: 8, w: 3, h: 4 },
    assignments: { x: 3, y: 8, w: 3, h: 4 },
    study: { x: 0, y: 12, w: 6, h: 7 },
    week: { x: 0, y: 19, w: 6, h: 3 },
    courses: { x: 0, y: 22, w: 6, h: 4 },
    notes: { x: 0, y: 26, w: 3, h: 4 },
    resources: { x: 3, y: 26, w: 3, h: 4 },
    'get-started': { x: 0, y: 30, w: 6, h: 4 },
  },
  mobile: {
    hero: { x: 0, y: 0, w: 1, h: 2 },
    focus: { x: 0, y: 2, w: 1, h: 3 },
    timeline: { x: 0, y: 5, w: 1, h: 4 },
    tasks: { x: 0, y: 9, w: 1, h: 4 },
    assignments: { x: 0, y: 13, w: 1, h: 4 },
    study: { x: 0, y: 17, w: 1, h: 7 },
    week: { x: 0, y: 24, w: 1, h: 2 },
    courses: { x: 0, y: 26, w: 1, h: 4 },
    notes: { x: 0, y: 30, w: 1, h: 4 },
    resources: { x: 0, y: 34, w: 1, h: 4 },
    'get-started': { x: 0, y: 38, w: 1, h: 4 },
  },
}

export function dashboardGridColumns(breakpoint: DashboardGridBreakpoint) {
  return breakpoint === 'desktop' ? 12 : breakpoint === 'tablet' ? 6 : 1
}

export function dashboardGridSpec(
  id: DashboardGridCardId,
  breakpoint: DashboardGridBreakpoint,
): DashboardGridCardSpec {
  const columns = dashboardGridColumns(breakpoint)
  const widths = BASE_WIDTHS[id]
  if (breakpoint === 'mobile') {
    return {
      ...BASE_SPECS[id],
      minW: 1,
      maxW: 1,
      minH: id === 'hero' ? 3 : id === 'tasks' ? 6 : BASE_SPECS[id].minH,
      w: 1,
    }
  }
  return {
    ...BASE_SPECS[id],
    minW: Math.min(widths.minW, columns),
    maxW: Math.min(widths.maxW, columns),
    w: Math.min(widths.w, columns),
  }
}

export function dashboardGridOverlap(a: DashboardGridItem, b: DashboardGridItem) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
}

export function clampDashboardGridItem(
  item: DashboardGridItem,
  breakpoint: DashboardGridBreakpoint,
): DashboardGridItem {
  const columns = dashboardGridColumns(breakpoint)
  const spec = dashboardGridSpec(item.id, breakpoint)
  const w = Math.max(spec.minW, Math.min(spec.maxW, Math.round(item.w)))
  const h = Math.max(spec.minH, Math.min(spec.maxH, Math.round(item.h)))
  return {
    ...item,
    x: Math.max(0, Math.min(columns - w, Math.round(item.x))),
    y: Math.max(0, Math.round(item.y)),
    w,
    h,
  }
}

function firstFreePosition(
  id: DashboardGridCardId,
  items: DashboardGridItem[],
  breakpoint: DashboardGridBreakpoint,
) {
  const spec = dashboardGridSpec(id, breakpoint)
  const w = spec.w
  const h = spec.h
  const columns = dashboardGridColumns(breakpoint)
  const occupied = items.filter((item) => !item.hidden)
  for (let y = 0; ; y += 1) {
    for (let x = 0; x <= columns - w; x += 1) {
      const candidate = { id, x, y, w, h }
      if (!occupied.some((item) => dashboardGridOverlap(candidate, item))) return candidate
    }
  }
}

export function compactDashboardGrid(
  items: DashboardGridItem[],
  breakpoint: DashboardGridBreakpoint,
): DashboardGridItem[] {
  const visible = items
    .filter((item) => !item.hidden)
    .map((item) => clampDashboardGridItem(item, breakpoint))
    .sort(
      (a, b) =>
        a.y - b.y || a.x - b.x || GRID_CARD_ORDER.indexOf(a.id) - GRID_CARD_ORDER.indexOf(b.id),
    )
  const placed: DashboardGridItem[] = []
  for (const item of visible) {
    let y = 0
    while (y <= item.y && placed.some((other) => dashboardGridOverlap({ ...item, y }, other)))
      y += 1
    if (y > item.y) {
      y = item.y
      while (placed.some((other) => dashboardGridOverlap({ ...item, y }, other))) y += 1
    }
    placed.push({ ...item, y })
  }
  const positions = new Map(placed.map((item) => [item.id, item]))
  return items.map((item) => positions.get(item.id) ?? item)
}

export function placeDashboardGridItem(
  items: DashboardGridItem[],
  id: DashboardGridCardId,
  target: Pick<DashboardGridItem, 'x' | 'y' | 'w' | 'h'>,
  breakpoint: DashboardGridBreakpoint,
): DashboardGridItem[] {
  const source = items.find((item) => item.id === id)
  if (!source) return items
  const fixed = clampDashboardGridItem({ ...source, ...target, hidden: false }, breakpoint)
  const placed: DashboardGridItem[] = [fixed]
  const others = items
    .filter((item) => item.id !== id && !item.hidden)
    .map((item) => clampDashboardGridItem(item, breakpoint))
    .sort(
      (a, b) =>
        a.y - b.y || a.x - b.x || GRID_CARD_ORDER.indexOf(a.id) - GRID_CARD_ORDER.indexOf(b.id),
    )

  for (const item of others) {
    const intersectsDropColumns = item.x < fixed.x + fixed.w && item.x + item.w > fixed.x
    const minimumY = item.y >= fixed.y && intersectsDropColumns ? fixed.y + fixed.h : 0
    let y = Math.max(0, minimumY)
    const lastCompactY = Math.max(y, item.y)
    while (y <= lastCompactY && placed.some((other) => dashboardGridOverlap({ ...item, y }, other)))
      y += 1
    if (y > lastCompactY) {
      y = lastCompactY
      while (placed.some((other) => dashboardGridOverlap({ ...item, y }, other))) y += 1
    }
    placed.push({ ...item, y })
  }

  const positions = new Map(placed.map((item) => [item.id, item]))
  return items.map((item) => positions.get(item.id) ?? item)
}

export function recordDashboardGridChange(
  history: DashboardGridHistory,
  before: DashboardGridItem[],
  after: DashboardGridItem[],
): DashboardGridHistory {
  return {
    past: [...history.past.slice(-19), { before: copyLayout(before), after: copyLayout(after) }],
    future: [],
  }
}

export function undoDashboardGridChange(history: DashboardGridHistory) {
  const entry = history.past[history.past.length - 1]
  if (!entry) return null
  return {
    layout: copyLayout(entry.before),
    history: {
      past: history.past.slice(0, -1),
      future: [...history.future, entry],
    },
  }
}

export function redoDashboardGridChange(history: DashboardGridHistory) {
  const entry = history.future[history.future.length - 1]
  if (!entry) return null
  return {
    layout: copyLayout(entry.after),
    history: {
      past: [...history.past, entry].slice(-20),
      future: history.future.slice(0, -1),
    },
  }
}

function defaultLayout(breakpoint: DashboardGridBreakpoint): DashboardGridItem[] {
  const positions = DEFAULT_POSITIONS[breakpoint]
  const items: DashboardGridItem[] = []
  for (const id of GRID_CARD_ORDER) {
    const placement = positions[id] ?? firstFreePosition(id, items, breakpoint)
    items.push(
      clampDashboardGridItem(
        { id, x: placement.x, y: placement.y, w: placement.w, h: placement.h },
        breakpoint,
      ),
    )
  }
  return compactDashboardGrid(items, breakpoint)
}

function isCardId(value: unknown): value is DashboardGridCardId {
  return typeof value === 'string' && GRID_CARD_ORDER.includes(value as DashboardGridCardId)
}

function normalizeStoredLayout(value: unknown, breakpoint: DashboardGridBreakpoint) {
  if (!Array.isArray(value)) return null
  const items: DashboardGridItem[] = []
  const seen = new Set<DashboardGridCardId>()
  for (const item of value) {
    if (!item || typeof item !== 'object' || !isCardId((item as DashboardGridItem).id)) return null
    const stored = item as DashboardGridItem
    if (seen.has(stored.id)) return null
    if (
      ![stored.x, stored.y, stored.w, stored.h].every(
        (measure) => typeof measure === 'number' && Number.isFinite(measure),
      ) ||
      (stored.hidden !== undefined && typeof stored.hidden !== 'boolean')
    )
      return null
    seen.add(stored.id)
    items.push(clampDashboardGridItem({ ...stored, hidden: stored.hidden ?? false }, breakpoint))
  }
  const savedVisible = items.filter((item) => !item.hidden)
  if (
    savedVisible.some((item, index) =>
      savedVisible.slice(index + 1).some((other) => dashboardGridOverlap(item, other)),
    )
  )
    return null
  for (const id of GRID_CARD_ORDER) {
    if (seen.has(id)) continue
    items.push(firstFreePosition(id, items, breakpoint))
  }
  const normalized = compactDashboardGrid(items, breakpoint)
  return normalized
}

export function restoreDashboardGridLayouts(
  value: unknown,
): Record<DashboardGridBreakpoint, DashboardGridItem[]> {
  const defaults = {
    desktop: defaultLayout('desktop'),
    tablet: defaultLayout('tablet'),
    mobile: defaultLayout('mobile'),
  }
  if (!value || typeof value !== 'object') return defaults
  const saved = value as { version?: unknown; layouts?: unknown }
  if (saved.version !== GRID_LAYOUT_VERSION || !saved.layouts || typeof saved.layouts !== 'object')
    return defaults
  const record = saved.layouts as Partial<Record<DashboardGridBreakpoint, unknown>>
  return {
    desktop: normalizeStoredLayout(record.desktop, 'desktop') ?? defaults.desktop,
    tablet: normalizeStoredLayout(record.tablet, 'tablet') ?? defaults.tablet,
    mobile: normalizeStoredLayout(record.mobile, 'mobile') ?? defaults.mobile,
  }
}

function readStoredLayouts() {
  try {
    const saved = localStorage.getItem('hmns:dashboardLayout')
    return saved
      ? restoreDashboardGridLayouts(JSON.parse(saved))
      : restoreDashboardGridLayouts(null)
  } catch {
    return restoreDashboardGridLayouts(null)
  }
}

interface PointerDragState {
  id: DashboardGridCardId
  mode: DashboardGridHandle
  initial: DashboardGridItem
  pointerId: number
  startX: number
  startY: number
  startScrollY: number
  startOffsetX: number
  startOffsetY: number
  handle: HTMLElement
}

interface KeyboardDragState {
  id: DashboardGridCardId
  mode: DashboardGridHandle
  initial: DashboardGridItem
}

function copyLayout(items: DashboardGridItem[]) {
  return items.map((item) => ({ ...item }))
}

export function useDashboardGrid() {
  const breakpoint = ref<DashboardGridBreakpoint>('desktop')
  const columns = computed(() => dashboardGridColumns(breakpoint.value))
  const layouts = ref(readStoredLayouts())
  const layout = computed(() => layouts.value[breakpoint.value])
  const visibleCards = computed(() => layout.value.filter((item) => !item.hidden))
  const hiddenCards = computed(() => layout.value.filter((item) => item.hidden))
  const activeCardIds = ref<DashboardGridCardId[] | null>(null)
  const navigableCards = computed(() => {
    const available = visibleCards.value
    if (activeCardIds.value) {
      return activeCardIds.value.flatMap((id) => {
        const item = available.find((candidate) => candidate.id === id)
        return item ? [item] : []
      })
    }
    return [...available].sort((a, b) => a.y - b.y || a.x - b.x)
  })
  const editing = ref(false)
  const announcement = ref('')
  const error = ref('')
  const toast = ref('')
  const rovingId = ref<DashboardGridCardId>('hero')
  const gridElement = ref<HTMLElement | null>(null)
  const pointerDrag = ref<PointerDragState | null>(null)
  const keyboardDrag = ref<KeyboardDragState | null>(null)
  const previewLayout = ref<DashboardGridItem[] | null>(null)
  const ghost = ref<{ id: DashboardGridCardId; x: number; y: number } | null>(null)
  const flipOffsets = ref<Record<string, { x: number; y: number }>>({})
  const history = ref<Record<DashboardGridBreakpoint, DashboardGridHistory>>({
    desktop: { past: [], future: [] },
    tablet: { past: [], future: [] },
    mobile: { past: [], future: [] },
  })
  const currentHistory = computed(() => history.value[breakpoint.value])
  const canUndo = computed(() => currentHistory.value.past.length > 0)
  const canRedo = computed(() => currentHistory.value.future.length > 0)

  let resizeHandler: (() => void) | undefined
  let frame = 0
  let pendingPointer: PointerEvent | null = null
  const reducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function getBreakpoint(width = window.innerWidth): DashboardGridBreakpoint {
    if (width < 768) return 'mobile'
    if (width <= 1199) return 'tablet'
    return 'desktop'
  }

  function setGridElement(element: Element | ComponentPublicInstance | null) {
    gridElement.value = element instanceof HTMLElement ? element : null
  }

  function setActiveCardIds(ids: DashboardGridCardId[]) {
    activeCardIds.value = ids
    if (!ids.includes(rovingId.value)) rovingId.value = ids[0] ?? 'hero'
  }

  function cardStyle(item: DashboardGridItem): CSSProperties {
    const shown = previewLayout.value?.find((candidate) => candidate.id === item.id)
    const xDelta = shown && shown.id !== pointerDrag.value?.id ? shown.x - item.x : 0
    const yDelta = shown && shown.id !== pointerDrag.value?.id ? shown.y - item.y : 0
    const flip = flipOffsets.value[item.id]
    let cellWidth = 0
    let gap = 0
    if (gridElement.value) {
      const styles = getComputedStyle(gridElement.value)
      gap = Number.parseFloat(styles.columnGap) || 0
      cellWidth =
        (gridElement.value.getBoundingClientRect().width - gap * (columns.value - 1)) /
        columns.value
    }
    const rowHeight =
      Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--dashboard-row-unit'),
      ) || 80
    const dx = xDelta * (cellWidth + gap) + (flip?.x ?? 0)
    const dy = yDelta * (rowHeight + gap) + (flip?.y ?? 0)
    return {
      gridColumn: `${item.x + 1} / span ${item.w}`,
      gridRow: `${item.y + 1} / span ${item.h}`,
      '--grid-shift-x': `${dx}px`,
      '--grid-shift-y': `${dy}px`,
    } as CSSProperties
  }

  function gridMetrics() {
    const element = gridElement.value
    const styles = element ? getComputedStyle(element) : null
    const gapX = Number.parseFloat(styles?.columnGap ?? '') || 0
    const gapY = Number.parseFloat(styles?.rowGap ?? '') || 0
    const width = element?.getBoundingClientRect().width ?? 0
    const cellWidth = columns.value ? (width - gapX * (columns.value - 1)) / columns.value : 0
    const rowHeight =
      Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--dashboard-row-unit'),
      ) || 80
    return { cellWidth, gapX, gapY, rowHeight }
  }

  function placeholderStyle(): CSSProperties | undefined {
    const drag = pointerDrag.value
    const target = previewLayout.value?.find((item) => item.id === drag?.id)
    if (!drag || !target) return undefined
    const { cellWidth, gapX, gapY, rowHeight } = gridMetrics()
    return {
      left: `${target.x * (cellWidth + gapX)}px`,
      top: `${target.y * (rowHeight + gapY)}px`,
      width: `${target.w * cellWidth + (target.w - 1) * gapX}px`,
      height: `${target.h * rowHeight + (target.h - 1) * gapY}px`,
    }
  }

  function ghostStyle(): CSSProperties | undefined {
    const drag = pointerDrag.value
    const pointer = ghost.value
    const target = previewLayout.value?.find((item) => item.id === drag?.id)
    if (!drag || !pointer || !target) return undefined
    const { cellWidth, gapX, gapY, rowHeight } = gridMetrics()
    return {
      left: `${pointer.x - drag.startOffsetX}px`,
      top: `${pointer.y - drag.startOffsetY}px`,
      width: `${target.w * cellWidth + (target.w - 1) * gapX}px`,
      height: `${target.h * rowHeight + (target.h - 1) * gapY}px`,
    }
  }

  function persistLayouts() {
    try {
      localStorage.setItem(
        'hmns:dashboardLayout',
        JSON.stringify({ version: GRID_LAYOUT_VERSION, layouts: layouts.value }),
      )
      error.value = ''
      return true
    } catch (cause) {
      error.value = cause instanceof Error ? cause.message : 'Could not save your dashboard layout.'
      toast.value = 'Layout could not be saved.'
      return false
    }
  }

  function getCardElements() {
    const elements = gridElement.value?.querySelectorAll<HTMLElement>('[data-grid-card]')
    return new Map(
      Array.from(elements ?? []).map((element) => [element.dataset.gridCard ?? '', element]),
    )
  }

  async function commitLayout(next: DashboardGridItem[], message?: string) {
    const activeBreakpoint = breakpoint.value
    const before = copyLayout(layouts.value[activeBreakpoint])
    const after = copyLayout(next)
    if (JSON.stringify(before) === JSON.stringify(after)) return
    const previousRects = new Map(
      [...getCardElements()].map(([id, element]) => [id, element.getBoundingClientRect()]),
    )
    history.value[activeBreakpoint] = {
      ...recordDashboardGridChange(history.value[activeBreakpoint], before, after),
    }
    layouts.value = { ...layouts.value, [activeBreakpoint]: after }
    persistLayouts()
    if (message) announcement.value = message
    if (reducedMotion()) return
    await nextTick()
    const offsets: Record<string, { x: number; y: number }> = {}
    for (const [id, element] of getCardElements()) {
      const previous = previousRects.get(id)
      if (!previous) continue
      const current = element.getBoundingClientRect()
      const x = previous.left - current.left
      const y = previous.top - current.top
      if (x || y) offsets[id] = { x, y }
    }
    flipOffsets.value = offsets
    await nextTick()
    requestAnimationFrame(() => (flipOffsets.value = {}))
  }

  function liveLayout(
    id: DashboardGridCardId,
    rect: Pick<DashboardGridItem, 'x' | 'y' | 'w' | 'h'>,
  ) {
    return placeDashboardGridItem(layout.value, id, rect, breakpoint.value)
  }

  function endPreview() {
    previewLayout.value = null
    pointerDrag.value = null
    keyboardDrag.value = null
    ghost.value = null
  }

  function releasePointer(handle: HTMLElement, pointerId: number) {
    if (!handle.hasPointerCapture?.(pointerId)) return
    try {
      handle.releasePointerCapture(pointerId)
    } catch {
      error.value = 'The drag was cancelled by the browser.'
    }
  }

  function startPointerDrag(
    event: PointerEvent,
    id: DashboardGridCardId,
    mode: DashboardGridHandle,
    handle: HTMLElement,
  ) {
    if (!editing.value || !gridElement.value || pointerDrag.value) return
    const initial = layout.value.find((item) => item.id === id)
    const card = [...getCardElements()].find(([cardId]) => cardId === id)?.[1]
    if (!initial || !card) return
    try {
      handle.setPointerCapture(event.pointerId)
    } catch {
      error.value = 'This browser could not capture the pointer for dragging.'
      return
    }
    const cardRect = card.getBoundingClientRect()
    pointerDrag.value = {
      id,
      mode,
      initial: { ...initial },
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startScrollY: window.scrollY,
      startOffsetX: event.clientX - cardRect.left,
      startOffsetY: event.clientY - cardRect.top,
      handle,
    }
    rovingId.value = id
    ghost.value = { id, x: event.clientX, y: event.clientY }
    previewLayout.value = liveLayout(id, initial)
    announcement.value = `${GRID_CARD_LABELS[id]} picked up.`
  }

  function pointerCandidate(state: PointerDragState, event: PointerEvent) {
    const styles = getComputedStyle(gridElement.value!)
    const gapX = Number.parseFloat(styles.columnGap) || 0
    const gapY = Number.parseFloat(styles.rowGap) || 0
    const gridWidth = gridElement.value!.getBoundingClientRect().width
    const cellWidth = (gridWidth - gapX * (columns.value - 1)) / columns.value
    const rowHeight =
      Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--dashboard-row-unit'),
      ) || 80
    const stepX = cellWidth + gapX
    const stepY = rowHeight + gapY
    const scrollDelta = window.scrollY - state.startScrollY
    const columnDelta = Math.round((event.clientX - state.startX) / stepX)
    const rowDelta = Math.round((event.clientY - state.startY + scrollDelta) / stepY)
    const candidate =
      state.mode === 'move'
        ? {
            ...state.initial,
            x: state.initial.x + columnDelta,
            y: state.initial.y + rowDelta,
          }
        : {
            ...state.initial,
            w: state.initial.w + columnDelta,
            h: state.initial.h + rowDelta,
          }
    return clampDashboardGridItem(candidate, breakpoint.value)
  }

  function processPointer(event: PointerEvent) {
    const state = pointerDrag.value
    if (!state || event.pointerId !== state.pointerId || !gridElement.value) return
    const candidate = pointerCandidate(state, event)
    previewLayout.value = liveLayout(state.id, candidate)
    ghost.value = { id: state.id, x: event.clientX, y: event.clientY }
    if (event.clientY < 64 && window.scrollY > 0) window.scrollBy(0, -18)
    else if (event.clientY > window.innerHeight - 64) window.scrollBy(0, 18)
  }

  function pointerMove(event: PointerEvent) {
    if (!pointerDrag.value || event.pointerId !== pointerDrag.value.pointerId) return
    pendingPointer = event
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      if (pendingPointer) processPointer(pendingPointer)
      pendingPointer = null
    })
  }

  function pointerUp(event: PointerEvent) {
    const state = pointerDrag.value
    if (!state || event.pointerId !== state.pointerId) return
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    processPointer(event)
    const result = previewLayout.value
    releasePointer(state.handle, state.pointerId)
    if (result) {
      const placed = result.find((item) => item.id === state.id)
      const message =
        state.mode === 'resize' && placed
          ? `${GRID_CARD_LABELS[state.id]} resized to ${placed.w} by ${placed.h}.`
          : placed
            ? `${GRID_CARD_LABELS[state.id]} moved to column ${placed.x + 1}, row ${placed.y + 1}.`
            : undefined
      void commitLayout(result, message)
    }
    endPreview()
  }

  function cancelPointerDrag() {
    const state = pointerDrag.value
    if (!state) return
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    releasePointer(state.handle, state.pointerId)
    announcement.value = `${GRID_CARD_LABELS[state.id]} drag cancelled.`
    endPreview()
  }

  function beginKeyboardDrag(id: DashboardGridCardId, mode: DashboardGridHandle) {
    const initial = layout.value.find((item) => item.id === id)
    if (!initial) return
    keyboardDrag.value = { id, mode, initial: { ...initial } }
    previewLayout.value = liveLayout(id, initial)
    rovingId.value = id
    announcement.value = `${GRID_CARD_LABELS[id]} picked up. Use arrow keys to ${mode === 'move' ? 'move' : 'resize'} it.`
  }

  function cancelKeyboardDrag() {
    if (!keyboardDrag.value) return
    announcement.value = `${GRID_CARD_LABELS[keyboardDrag.value.id]} change cancelled.`
    endPreview()
  }

  function finishKeyboardDrag() {
    const state = keyboardDrag.value
    const result = previewLayout.value
    if (!state || !result) return
    const item = result.find((candidate) => candidate.id === state.id)
    const message =
      state.mode === 'resize' && item
        ? `${GRID_CARD_LABELS[state.id]} resized to ${item.w} by ${item.h}.`
        : item
          ? `${GRID_CARD_LABELS[state.id]} moved to column ${item.x + 1}, row ${item.y + 1}.`
          : undefined
    void commitLayout(result, message)
    endPreview()
  }

  function resizeByKeyboard(
    id: DashboardGridCardId,
    direction: 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight',
  ) {
    const item = layout.value.find((candidate) => candidate.id === id)
    if (!item) return
    const next = {
      ...item,
      w: item.w + (direction === 'ArrowRight' ? 1 : direction === 'ArrowLeft' ? -1 : 0),
      h: item.h + (direction === 'ArrowDown' ? 1 : direction === 'ArrowUp' ? -1 : 0),
    }
    const result = liveLayout(id, clampDashboardGridItem(next, breakpoint.value))
    const placed = result.find((candidate) => candidate.id === id)
    if (!placed || (placed.w === item.w && placed.h === item.h)) return
    void commitLayout(result, `${GRID_CARD_LABELS[id]} resized to ${placed.w} by ${placed.h}.`)
  }

  async function focusCardHandle(id: DashboardGridCardId, direction: -1 | 1) {
    const candidates = navigableCards.value
    const currentIndex = candidates.findIndex((item) => item.id === id)
    if (currentIndex < 0 || !candidates.length) return
    const next = candidates[(currentIndex + direction + candidates.length) % candidates.length]
    rovingId.value = next.id
    await nextTick()
    const buttons = gridElement.value?.querySelectorAll<HTMLButtonElement>(
      '[data-grid-handle="move"]',
    )
    Array.from(buttons ?? [])
      .find((button) => button.dataset.cardId === next.id)
      ?.focus()
  }

  function handleKey(id: DashboardGridCardId, mode: DashboardGridHandle, event: KeyboardEvent) {
    const state = keyboardDrag.value
    if (state && state.id !== id) return
    if (event.key === 'Escape' && state) {
      event.preventDefault()
      cancelKeyboardDrag()
      return
    }
    if (state && (event.key === ' ' || event.key === 'Enter')) {
      event.preventDefault()
      finishKeyboardDrag()
      return
    }
    if (state && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault()
      const current = previewLayout.value?.find((item) => item.id === id)
      if (!current) return
      const candidate =
        state.mode === 'move'
          ? {
              ...current,
              x: current.x + (event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0),
              y: current.y + (event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0),
            }
          : {
              ...current,
              w: current.w + (event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0),
              h: current.h + (event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0),
            }
      previewLayout.value = liveLayout(id, clampDashboardGridItem(candidate, breakpoint.value))
      const placed = previewLayout.value.find((item) => item.id === id)
      if (placed)
        announcement.value =
          state.mode === 'move'
            ? `${GRID_CARD_LABELS[id]} moved to column ${placed.x + 1}, row ${placed.y + 1}.`
            : `${GRID_CARD_LABELS[id]} resized to ${placed.w} by ${placed.h}.`
      return
    }
    if (mode === 'resize' && event.shiftKey && event.key.startsWith('Arrow')) {
      event.preventDefault()
      resizeByKeyboard(id, event.key as 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight')
      return
    }
    if (
      mode === 'move' &&
      !state &&
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)
    ) {
      event.preventDefault()
      void focusCardHandle(id, event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1)
      return
    }
    if (!state && (event.key === ' ' || event.key === 'Enter')) {
      event.preventDefault()
      beginKeyboardDrag(id, mode)
    }
  }

  async function hideCard(id: DashboardGridCardId) {
    const next = layout.value.map((item) => (item.id === id ? { ...item, hidden: true } : item))
    const compacted = compactDashboardGrid(next, breakpoint.value)
    await commitLayout(compacted, `${GRID_CARD_LABELS[id]} hidden.`)
  }

  async function showCard(id: DashboardGridCardId) {
    const next = copyLayout(layout.value)
    const index = next.findIndex((item) => item.id === id)
    if (index < 0) return
    next[index] = {
      ...next[index],
      ...firstFreePosition(id, next, breakpoint.value),
      hidden: false,
    }
    await commitLayout(
      compactDashboardGrid(next, breakpoint.value),
      `${GRID_CARD_LABELS[id]} restored.`,
    )
  }

  function applyPreset(id: DashboardGridCardId, preset: DashboardGridPreset) {
    const item = layout.value.find((candidate) => candidate.id === id)
    if (!item) return
    const spec = dashboardGridSpec(id, breakpoint.value)
    const mobileHeights: Record<DashboardGridPreset, number> = {
      small: Math.max(spec.minH, 2),
      medium: Math.max(spec.minH, 3),
      large: Math.max(spec.minH, 5),
      wide: Math.max(spec.minH, 7),
    }
    const widths: Record<DashboardGridPreset, number> = {
      small: Math.max(spec.minW, Math.min(spec.maxW, 4)),
      medium: spec.w,
      large: Math.max(spec.minW, Math.min(spec.maxW, 8)),
      wide: spec.maxW,
    }
    const heights: Record<DashboardGridPreset, number> = {
      small: Math.max(spec.minH, 3),
      medium: spec.h,
      large: Math.max(spec.minH, Math.min(spec.maxH, 6)),
      wide: spec.maxH,
    }
    const resized = clampDashboardGridItem(
      {
        ...item,
        w: breakpoint.value === 'mobile' ? 1 : widths[preset],
        h: breakpoint.value === 'mobile' ? mobileHeights[preset] : heights[preset],
      },
      breakpoint.value,
    )
    const result = liveLayout(id, resized)
    void commitLayout(result, `${GRID_CARD_LABELS[id]} resized to ${resized.w} by ${resized.h}.`)
  }

  function moveMobileCard(id: DashboardGridCardId, direction: -1 | 1) {
    const ordered = [...navigableCards.value].sort((a, b) => a.y - b.y)
    const index = ordered.findIndex((item) => item.id === id)
    const target = index + direction
    if (index < 0 || target < 0 || target >= ordered.length) return
    const [item] = ordered.splice(index, 1)
    ordered.splice(target, 0, item)
    let y = 0
    const moved = new Map<DashboardGridCardId, DashboardGridItem>()
    for (const card of ordered) {
      moved.set(card.id, { ...card, x: 0, y, w: 1 })
      y += card.h
    }
    const next = layout.value.map((card) => moved.get(card.id) ?? card)
    void commitLayout(next, `${GRID_CARD_LABELS[id]} moved to position ${target + 1}.`)
  }

  function setHidden(id: DashboardGridCardId, hidden: boolean) {
    if (hidden) void hideCard(id)
    else void showCard(id)
  }

  async function resetLayout() {
    await commitLayout(defaultLayout(breakpoint.value), 'Layout reset. Undo is available.')
    toast.value = 'Layout reset.'
  }

  async function undo() {
    const current = history.value[breakpoint.value]
    const result = undoDashboardGridChange(current)
    if (!result) return
    history.value[breakpoint.value] = result.history
    layouts.value = { ...layouts.value, [breakpoint.value]: result.layout }
    persistLayouts()
    announcement.value = 'Layout change undone.'
    await nextTick()
  }

  async function redo() {
    const current = history.value[breakpoint.value]
    const result = redoDashboardGridChange(current)
    if (!result) return
    history.value[breakpoint.value] = result.history
    layouts.value = { ...layouts.value, [breakpoint.value]: result.layout }
    persistLayouts()
    announcement.value = 'Layout change redone.'
    await nextTick()
  }

  function setEditing(value: boolean) {
    editing.value = value
    if (!value) {
      cancelPointerDrag()
      cancelKeyboardDrag()
      toast.value = ''
    }
    if (navigableCards.value.length) rovingId.value = navigableCards.value[0].id
  }

  function updateBreakpoint() {
    const next = getBreakpoint()
    if (next !== breakpoint.value) breakpoint.value = next
  }

  watch(breakpoint, () => {
    cancelPointerDrag()
    cancelKeyboardDrag()
    rovingId.value = navigableCards.value[0]?.id ?? 'hero'
  })

  onMounted(() => {
    updateBreakpoint()
    resizeHandler = updateBreakpoint
    window.addEventListener('resize', resizeHandler, { passive: true })
  })
  onUnmounted(() => {
    if (resizeHandler) window.removeEventListener('resize', resizeHandler)
    if (frame) cancelAnimationFrame(frame)
  })

  return {
    breakpoint,
    columns,
    layout,
    visibleCards,
    hiddenCards,
    editing,
    announcement,
    error,
    toast,
    rovingId,
    gridElement,
    pointerDrag,
    keyboardDrag,
    previewLayout,
    ghost,
    canUndo,
    canRedo,
    cardStyle,
    placeholderStyle,
    ghostStyle,
    setGridElement,
    setActiveCardIds,
    setEditing,
    startPointerDrag,
    pointerMove,
    pointerUp,
    cancelPointerDrag,
    handleKey,
    cancelKeyboardDrag,
    hideCard,
    showCard,
    setHidden,
    applyPreset,
    moveMobileCard,
    resetLayout,
    undo,
    redo,
  }
}
