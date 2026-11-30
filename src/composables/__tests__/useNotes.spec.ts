import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useNotes } from '../useNotes'
import { localData } from '@/services/localData'

describe('useNotes', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('filters and sorts notes, then autosaves a new draft after 600ms', async () => {
    localData.notes.add({
      title: 'History',
      content: 'Ancient Rome',
      courseId: 2,
      createdAt: '2024-01-01T10:00:00.000Z',
    })
    localData.notes.add({
      title: 'Biology',
      content: 'Cell structure',
      courseId: 1,
      pinned: true,
      createdAt: '2024-02-01T10:00:00.000Z',
    })

    let notesController: ReturnType<typeof useNotes> | undefined
    const routeComponent = defineComponent({
      setup() {
        notesController = useNotes(router.currentRoute, router)
        return () => h('div')
      },
    })
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/notes', component: routeComponent }],
    })
    await router.push('/notes')
    const wrapper = mount(defineComponent({ setup: () => () => h(RouterView) }), {
      global: { plugins: [router] },
    })
    await router.isReady()
    const controller = notesController
    if (!controller) throw new Error('Notes controller did not initialize.')

    controller.loadNotes()
    controller.activeFilter.value = 'course:1'
    expect(controller.filteredNotes.value.map((note) => note.title)).toEqual(['Biology'])

    controller.activeFilter.value = 'all'
    controller.sortOrder.value = 'title'
    expect(controller.filteredNotes.value.map((note) => note.title)).toEqual(['Biology', 'History'])

    controller.startNewNote()
    controller.updateDraft({ title: 'Chemistry', content: 'Atomic structure' })
    await vi.advanceTimersByTimeAsync(599)
    expect(localData.notes.list().map((note) => note.title)).not.toContain('Chemistry')

    await vi.advanceTimersByTimeAsync(1)
    expect(localData.notes.list().map((note) => note.title)).toContain('Chemistry')
    wrapper.unmount()
  })
})
