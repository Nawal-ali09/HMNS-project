import { computed, onBeforeUnmount, ref, toValue, watch, type MaybeRef } from 'vue'
import {
  onBeforeRouteLeave,
  onBeforeRouteUpdate,
  type LocationQueryRaw,
  type RouteLocationNormalizedLoaded,
  type Router,
} from 'vue-router'
import { localData, type Note } from '@/services/localData'

export type NotesFilter = 'all' | 'pinned' | `course:${number}`
export type NotesSort = 'recent' | 'newest' | 'title'
export type NoteSaveState = 'idle' | 'saving' | 'saved' | 'error'

export interface NoteDraft {
  id: number
  title: string
  content: string
  courseId?: number
  pinned: boolean
  createdAt: string
  updatedAt: string
}

export function useNotes(route: MaybeRef<RouteLocationNormalizedLoaded>, router: Router) {
  const notes = ref<Note[]>([])
  const searchQuery = ref('')
  const activeFilter = ref<NotesFilter>('all')
  const sortOrder = ref<NotesSort>('recent')
  const draft = ref<NoteDraft | null>(null)
  const saveState = ref<NoteSaveState>('idle')
  const pageError = ref('')
  const isDirty = ref(false)
  let saveTimer: ReturnType<typeof setTimeout> | undefined
  let nextTemporaryId = -1
  let loaded = false

  const filteredNotes = computed(() => {
    const query = searchQuery.value.trim().toLocaleLowerCase()
    const matches = notes.value.filter((note) => {
      const matchesQuery =
        !query || `${note.title} ${note.content}`.toLocaleLowerCase().includes(query)
      const matchesFilter =
        activeFilter.value === 'all' ||
        (activeFilter.value === 'pinned'
          ? Boolean(note.pinned)
          : note.courseId === Number(activeFilter.value.slice('course:'.length)))
      return matchesQuery && matchesFilter
    })

    return matches.sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1
      if (sortOrder.value === 'title') return a.title.localeCompare(b.title)
      const aDate =
        sortOrder.value === 'newest'
          ? timestamp(a.createdAt ?? a.updatedAt)
          : timestamp(a.updatedAt ?? a.createdAt)
      const bDate =
        sortOrder.value === 'newest'
          ? timestamp(b.createdAt ?? b.updatedAt)
          : timestamp(b.updatedAt ?? b.createdAt)
      return bDate - aDate
    })
  })

  const visibleNotes = computed(() => {
    if (!draft.value || draft.value.id >= 0) return filteredNotes.value
    const query = searchQuery.value.trim().toLocaleLowerCase()
    const matchesQuery =
      !query || `${draft.value.title} ${draft.value.content}`.toLocaleLowerCase().includes(query)
    const matchesFilter =
      activeFilter.value === 'all' ||
      (activeFilter.value === 'pinned'
        ? draft.value.pinned
        : draft.value.courseId === Number(activeFilter.value.slice('course:'.length)))
    return matchesQuery && matchesFilter
      ? [draftAsNote(draft.value), ...filteredNotes.value]
      : filteredNotes.value
  })

  function loadNotes() {
    try {
      notes.value = localData.notes.list()
      pageError.value = ''
      loaded = true
      applyRouteSelection()
    } catch (error) {
      pageError.value =
        error instanceof Error ? error.message : 'Could not load notes from storage.'
      console.error('Failed to load notes:', error)
    }
  }

  function draftAsNote(value: NoteDraft): Note {
    return { ...value }
  }

  function setDraft(note: Note) {
    const now = new Date().toISOString()
    draft.value = {
      id: note.id,
      title: note.title,
      content: note.content,
      courseId: note.courseId,
      pinned: Boolean(note.pinned),
      createdAt: note.createdAt ?? note.updatedAt ?? now,
      updatedAt: note.updatedAt ?? note.createdAt ?? now,
    }
    isDirty.value = false
    saveState.value = 'idle'
  }

  function createDraft(courseId?: number) {
    const now = new Date().toISOString()
    draft.value = {
      id: nextTemporaryId--,
      title: '',
      content: '',
      courseId,
      pinned: false,
      createdAt: now,
      updatedAt: now,
    }
    isDirty.value = false
    saveState.value = 'idle'
  }

  function applyRouteSelection() {
    const currentRoute = toValue(route)
    if (currentRoute.query.create === '1' || currentRoute.query.create === '') {
      const courseId = requestedCourseId(currentRoute.query)
      if (!draft.value || draft.value.id >= 0 || draft.value.courseId !== courseId) {
        if (draft.value && draft.value.id < 0) flushSave(false)
        if (saveState.value !== 'error') createDraft(courseId)
      }
      return
    }

    const queryId = currentRoute.query.note
    if (queryId !== undefined) {
      const id = Number(queryId)
      const note = notes.value.find((item) => item.id === id)
      if (note) {
        if (draft.value?.id !== note.id) setDraft(note)
        return
      }
      const fallback = notes.value[0]
      if (fallback) {
        setDraft(fallback)
        void router.replace({
          path: currentRoute.path,
          query: { ...currentRoute.query, note: String(fallback.id) },
        })
      } else {
        draft.value = null
        const query: LocationQueryRaw = { ...currentRoute.query }
        delete query.note
        void router.replace({ path: currentRoute.path, query })
      }
      return
    }

    if (draft.value && draft.value.id < 0) flushSave(false)
    const first = notes.value[0]
    if (first) {
      if (draft.value?.id !== first.id) setDraft(first)
    } else {
      draft.value = null
    }
  }

  function updateDraft(
    patch: Partial<Pick<NoteDraft, 'title' | 'content' | 'courseId' | 'pinned'>>,
  ) {
    if (!draft.value) return
    Object.assign(draft.value, patch)
    isDirty.value = true
    scheduleSave()
  }

  function scheduleSave() {
    if (!draft.value) return
    clearTimeout(saveTimer)
    saveState.value = 'idle'
    saveTimer = setTimeout(() => flushSave(), 600)
  }

  function flushSave(updateRoute = true): Note | null {
    clearTimeout(saveTimer)
    saveTimer = undefined
    const currentDraft = draft.value
    if (!currentDraft) return null
    const title = currentDraft.title.trim()
    const content = currentDraft.content
    const isNew = currentDraft.id < 0
    if (isNew && !title && !content.trim()) return null
    if (!isNew && !isDirty.value) {
      return notes.value.find((note) => note.id === currentDraft.id) ?? draftAsNote(currentDraft)
    }

    saveState.value = 'saving'
    try {
      const now = new Date().toISOString()
      const payload = {
        title: title || 'Untitled note',
        content,
        courseId: currentDraft.courseId,
        pinned: currentDraft.pinned,
        createdAt: currentDraft.createdAt,
        updatedAt: now,
      }
      const saved = isNew
        ? localData.notes.add(payload)
        : localData.notes.update(currentDraft.id, payload)
      if (!saved) throw new Error('This note is no longer available.')

      currentDraft.id = saved.id
      currentDraft.title = saved.title
      currentDraft.createdAt = saved.createdAt ?? now
      currentDraft.updatedAt = saved.updatedAt ?? now
      isDirty.value = false
      notes.value = localData.notes.list()
      saveState.value = 'saved'
      pageError.value = ''

      if (updateRoute) {
        const currentRoute = toValue(route)
        const query: LocationQueryRaw = { ...currentRoute.query, note: String(saved.id) }
        delete query.create
        void router.replace({ path: currentRoute.path, query })
      }
      return saved
    } catch (error) {
      saveState.value = 'error'
      pageError.value = error instanceof Error ? error.message : 'Could not save this note.'
      console.error('Failed to save note:', error)
      return null
    }
  }

  function retrySave() {
    return flushSave()
  }

  function selectNote(id: number) {
    const currentRoute = toValue(route)
    if (draft.value?.id === id && Number(currentRoute.query.note) === id) return
    if (draft.value?.id !== id) {
      flushSave(false)
      if (saveState.value === 'error') return
    }
    const query: LocationQueryRaw = { ...currentRoute.query, note: String(id) }
    delete query.create
    void router.replace({ path: currentRoute.path, query })
  }

  function startNewNote(courseId?: number) {
    flushSave(false)
    if (saveState.value === 'error') return
    createDraft(courseId)
    const currentRoute = toValue(route)
    const query: LocationQueryRaw = { ...currentRoute.query, create: '1' }
    delete query.note
    if (courseId) query.course = String(courseId)
    else {
      delete query.course
      delete query.courseId
    }
    void router.replace({ path: currentRoute.path, query })
  }

  function exitEditor() {
    flushSave(false)
    if (saveState.value === 'error') return
    const currentRoute = toValue(route)
    const query: LocationQueryRaw = { ...currentRoute.query }
    delete query.note
    delete query.create
    void router.replace({ path: currentRoute.path, query })
  }

  function togglePinned(note: Note) {
    if (draft.value?.id === note.id && note.id < 0) {
      updateDraft({ pinned: !draft.value.pinned })
      return true
    }
    const now = new Date().toISOString()
    try {
      const updated = localData.notes.update(note.id, {
        title: note.title,
        content: note.content,
        courseId: note.courseId,
        pinned: !note.pinned,
        createdAt: note.createdAt,
        updatedAt: now,
      })
      if (!updated) throw new Error('This note is no longer available.')
      notes.value = localData.notes.list()
      if (draft.value?.id === note.id) draft.value.pinned = Boolean(updated.pinned)
      if (draft.value?.id === note.id) {
        clearTimeout(saveTimer)
        saveTimer = undefined
        draft.value.updatedAt = updated.updatedAt ?? now
        isDirty.value = false
      }
      saveState.value = 'saved'
      pageError.value = ''
      return true
    } catch (error) {
      pageError.value = error instanceof Error ? error.message : 'Could not update the pinned note.'
      console.error('Failed to update note pin:', error)
      return false
    }
  }

  function deleteNote(id: number) {
    try {
      if (draft.value?.id === id) {
        clearTimeout(saveTimer)
        saveTimer = undefined
        isDirty.value = false
      }
      localData.notes.delete(id)
      notes.value = localData.notes.list()
      if (draft.value?.id === id) draft.value = null
      const currentRoute = toValue(route)
      if (Number(currentRoute.query.note) === id) {
        const query: LocationQueryRaw = { ...currentRoute.query }
        delete query.note
        void router.replace({ path: currentRoute.path, query })
      }
      pageError.value = ''
      return true
    } catch (error) {
      pageError.value = error instanceof Error ? error.message : 'Could not delete this note.'
      console.error('Failed to delete note:', error)
      return false
    }
  }

  function moveSelection(direction: -1 | 1) {
    const selectable = visibleNotes.value.filter((note) => note.id > 0)
    if (!selectable.length) return
    const currentIndex = selectable.findIndex((note) => note.id === draft.value?.id)
    const nextIndex =
      currentIndex < 0
        ? direction === 1
          ? 0
          : selectable.length - 1
        : (currentIndex + direction + selectable.length) % selectable.length
    selectNote(selectable[nextIndex].id)
  }

  const routeKey = computed(() => {
    const currentRoute = toValue(route)
    return `${currentRoute.fullPath}`
  })

  watch(routeKey, (next, previous) => {
    if (!loaded || next === previous) return
    if (toValue(route).path === '/notes') applyRouteSelection()
  })

  onBeforeRouteUpdate((to) => {
    const courseId = requestedCourseId(to.query)
    const selectsCurrentDraft =
      to.path === '/notes' &&
      ((draft.value?.id !== undefined &&
        draft.value.id < 0 &&
        (to.query.create === '1' || to.query.create === '') &&
        draft.value.courseId === courseId) ||
        (draft.value?.id !== undefined &&
          draft.value.id > 0 &&
          Number(to.query.note) === draft.value.id))
    if (!selectsCurrentDraft) flushSave(false)
    return saveState.value !== 'error'
  })
  onBeforeRouteLeave(() => {
    flushSave(false)
    return saveState.value !== 'error'
  })

  onBeforeUnmount(() => {
    clearTimeout(saveTimer)
    flushSave(false)
  })

  return {
    notes,
    draft,
    searchQuery,
    activeFilter,
    sortOrder,
    filteredNotes,
    visibleNotes,
    saveState,
    pageError,
    loadNotes,
    updateDraft,
    flushSave,
    retrySave,
    selectNote,
    moveSelection,
    startNewNote,
    exitEditor,
    togglePinned,
    deleteNote,
  }
}

function timestamp(value?: string) {
  if (!value) return 0
  const parsed = Date.parse(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function requestedCourseId(query: RouteLocationNormalizedLoaded['query']) {
  const courseId = Number(query.course ?? query.courseId)
  return Number.isSafeInteger(courseId) && courseId > 0 ? courseId : undefined
}
