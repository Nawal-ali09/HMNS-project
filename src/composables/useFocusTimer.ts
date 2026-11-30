import { computed, onMounted, onUnmounted, ref } from 'vue'
import { localData, type StudySession } from '@/services/localData'

export type FocusTimerStatus = 'idle' | 'running' | 'paused'

export interface FocusTimerState {
  status: FocusTimerStatus
  durationMinutes: number
  startedAt?: number
  endsAt?: number
  pausedRemainingMs?: number
  courseId?: number
}

const STORAGE_KEY = 'hmns:focusTimer'
const timerState = ref<FocusTimerState>(restoreTimer())
const timerNow = ref(Date.now())
const timerPersistenceError = ref('')
const studySessionError = ref('')
const unsavedSession = ref<Omit<StudySession, 'id'> | null>(null)
const timerError = computed(() => studySessionError.value || timerPersistenceError.value)
let timerInterval: number | undefined
let completionListener: (() => void) | undefined

function restoreTimer(): FocusTimerState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return { status: 'idle', durationMinutes: 25 }
    const state: unknown = JSON.parse(saved)
    if (!state || typeof state !== 'object') throw new Error('Invalid timer state.')
    const candidate = state as Partial<FocusTimerState>
    if (
      !['idle', 'running', 'paused'].includes(candidate.status ?? '') ||
      ![15, 25, 45].includes(candidate.durationMinutes ?? 0) ||
      !validTimestamp(candidate.startedAt) ||
      !validTimestamp(candidate.endsAt) ||
      !validRemaining(candidate.pausedRemainingMs)
    )
      throw new Error('Invalid timer state.')
    return {
      status: candidate.status as FocusTimerStatus,
      durationMinutes: candidate.durationMinutes as number,
      startedAt: candidate.startedAt,
      endsAt: candidate.endsAt,
      pausedRemainingMs: candidate.pausedRemainingMs,
      courseId: candidate.courseId,
    }
  } catch {
    return { status: 'idle', durationMinutes: 25 }
  }
}

function persistTimer() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(timerState.value))
    timerPersistenceError.value = ''
  } catch (cause) {
    timerPersistenceError.value =
      cause instanceof Error ? cause.message : 'The timer could not be saved in this browser.'
  }
}

function remainingMilliseconds(state: FocusTimerState, now = Date.now()) {
  if (state.status === 'idle') return state.durationMinutes * 60_000
  if (state.status === 'paused') return Math.max(0, state.pausedRemainingMs ?? 0)
  if (state.endsAt !== undefined) return Math.max(0, state.endsAt - now)
  if (state.startedAt === undefined) return 0
  return Math.max(0, state.startedAt + state.durationMinutes * 60_000 - now)
}

export { remainingMilliseconds }

function validTimestamp(value: unknown): value is number | undefined {
  return value === undefined || (typeof value === 'number' && Number.isFinite(value))
}

function validRemaining(value: unknown): value is number | undefined {
  return value === undefined || (typeof value === 'number' && Number.isFinite(value) && value >= 0)
}

const remainingMs = computed(() => remainingMilliseconds(timerState.value, timerNow.value))
const remainingSeconds = computed(() => Math.ceil(remainingMs.value / 1000))
const formattedTime = computed(
  () =>
    `${String(Math.floor(remainingSeconds.value / 60)).padStart(2, '0')}:${String(
      remainingSeconds.value % 60,
    ).padStart(2, '0')}`,
)
const isActive = computed(() => timerState.value.status !== 'idle')
const isRunning = computed(() => timerState.value.status === 'running')

function saveSession(elapsedMinutes: number) {
  if (elapsedMinutes < 1 || timerState.value.startedAt === undefined) return
  unsavedSession.value = {
    date: new Date(timerState.value.startedAt).toISOString(),
    minutes: elapsedMinutes,
    ...(timerState.value.courseId === undefined ? {} : { courseId: timerState.value.courseId }),
  }
  retrySaveSession()
}

function retrySaveSession() {
  if (!unsavedSession.value) {
    persistTimer()
    return
  }
  try {
    localData.studySessions.add(unsavedSession.value)
    unsavedSession.value = null
    studySessionError.value = ''
    completionListener?.()
  } catch (cause) {
    studySessionError.value =
      cause instanceof Error ? cause.message : 'Your study session could not be saved.'
  }
}

function stopAndSave(completed = false) {
  const state = timerState.value
  const elapsed =
    state.status === 'running'
      ? state.durationMinutes * 60_000 - remainingMilliseconds(state, Date.now())
      : state.status === 'paused'
        ? state.durationMinutes * 60_000 - (state.pausedRemainingMs ?? 0)
        : 0
  const startedAt =
    state.status === 'running'
      ? state.startedAt
      : state.status === 'paused' && state.startedAt !== undefined
        ? state.startedAt
        : undefined
  if (startedAt !== undefined) {
    timerState.value = { ...state, startedAt }
    saveSession(completed ? state.durationMinutes : Math.floor(elapsed / 60_000))
  }
  timerState.value = { status: 'idle', durationMinutes: state.durationMinutes }
  persistTimer()
  if (timerInterval !== undefined) {
    stopTimerInterval()
  }
}

function start(courseId?: number) {
  const startedAt = Date.now()
  timerState.value = {
    status: 'running',
    durationMinutes: timerState.value.durationMinutes,
    startedAt,
    endsAt: startedAt + timerState.value.durationMinutes * 60_000,
    ...((courseId ?? timerState.value.courseId) === undefined
      ? {}
      : { courseId: courseId ?? timerState.value.courseId }),
  }
  timerNow.value = Date.now()
  persistTimer()
  ensureTimerInterval()
}

function pause() {
  if (timerState.value.status !== 'running') return
  timerNow.value = Date.now()
  timerState.value = {
    ...timerState.value,
    status: 'paused',
    pausedRemainingMs: remainingMilliseconds(timerState.value, timerNow.value),
    endsAt: undefined,
  }
  persistTimer()
  stopTimerInterval()
}

function resume() {
  if (timerState.value.status !== 'paused') return
  const remaining = timerState.value.pausedRemainingMs ?? 0
  timerState.value = {
    ...timerState.value,
    status: 'running',
    endsAt: Date.now() + remaining,
    pausedRemainingMs: undefined,
  }
  timerNow.value = Date.now()
  persistTimer()
  ensureTimerInterval()
}

function toggle(courseId?: number) {
  if (timerState.value.status === 'running') pause()
  else if (timerState.value.status === 'paused') resume()
  else start(courseId)
}

function reset() {
  stopAndSave(false)
}

function setDuration(durationMinutes: number) {
  if (![15, 25, 45].includes(durationMinutes) || timerState.value.status !== 'idle') return
  timerState.value = { status: 'idle', durationMinutes }
  persistTimer()
}

function setCourse(courseId?: number) {
  if (timerState.value.status !== 'idle') return
  timerState.value = {
    ...timerState.value,
    courseId,
  }
  persistTimer()
}

function ensureTimerInterval() {
  if (timerInterval !== undefined) return
  timerInterval = window.setInterval(() => {
    timerNow.value = Date.now()
    if (timerState.value.status === 'running' && remainingMs.value <= 0) stopAndSave(true)
  }, 250)
}

function stopTimerInterval() {
  if (timerInterval === undefined) return
  window.clearInterval(timerInterval)
  timerInterval = undefined
}

function useFocusTimer(onComplete?: () => void) {
  if (onComplete) completionListener = onComplete
  onMounted(() => {
    timerNow.value = Date.now()
    if (timerState.value.status === 'running') ensureTimerInterval()
  })
  onUnmounted(() => {
    if (onComplete && completionListener === onComplete) completionListener = undefined
  })
  return {
    state: timerState,
    status: computed(() => timerState.value.status),
    durationMinutes: computed(() => timerState.value.durationMinutes),
    courseId: computed(() => timerState.value.courseId),
    remainingMs,
    formattedTime,
    isActive,
    isRunning,
    error: timerError,
    hasPendingSession: computed(() => unsavedSession.value !== null),
    toggle,
    start,
    pause,
    resume,
    reset,
    setDuration,
    setCourse,
    retry: retrySaveSession,
  }
}

export { useFocusTimer }

if (typeof window !== 'undefined') {
  if (timerState.value.status === 'running') ensureTimerInterval()
}
