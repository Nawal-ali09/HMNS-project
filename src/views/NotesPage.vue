<template>
  <AppShell>
    <main
      class="notes-workspace"
      :class="{
        'is-editor-open': editorOpenOnMobile,
        'is-focus-mode': focusMode,
      }"
    >
      <AppPageHeader
        class="notes-workspace__heading"
        title="Notes"
        subtitle="A quiet space for your thoughts, class notes, and ideas."
      />

      <p v-if="pageError" class="notes-workspace__error" role="alert">
        {{ pageError }}
        <AppButton variant="ghost" @click="loadData">Try again</AppButton>
      </p>

      <div class="notes-workspace__layout">
        <NotesList
          ref="notesList"
          v-model:search-query="searchQuery"
          v-model:active-filter="activeFilter"
          v-model:sort-order="sortOrder"
          :all-notes="allNotes"
          :visible-notes="visibleNotes"
          :courses="courses"
          :selected-id="draft?.id ?? null"
          @new-note="startNewNote"
          @select="selectNote"
          @toggle-pin="togglePinned"
          @delete="requestDelete"
          @clear-filters="clearFilters"
        />

        <section v-if="draft" class="notes-editor-pane" aria-label="Note writing area">
          <button
            class="notes-editor-pane__back"
            type="button"
            aria-label="Back to notes list"
            @click="exitEditor"
          >
            <ArrowLeft :size="16" aria-hidden="true" />
            Notes
          </button>
          <NoteToolbar
            :note="draft"
            :courses="courses"
            :save-state="saveState"
            :error-message="saveState === 'error' ? pageError : ''"
            :focus-mode="focusMode"
            @update:course-id="updateDraft({ courseId: $event })"
            @toggle-pin="togglePinned(draft)"
            @toggle-focus="toggleFocusMode"
            @delete="requestDelete(draft)"
            @retry="retrySave"
            @copy="copyNote"
            @download="downloadNote"
          />
          <Transition name="note-editor-switch" mode="out-in">
            <NoteEditor
              v-if="draft"
              :key="draft.id"
              ref="noteEditor"
              :note="draft"
              @update:title="updateDraft({ title: $event })"
              @update:content="updateDraft({ content: $event })"
            />
          </Transition>
        </section>
        <section v-else class="notes-editor-empty" aria-label="Note editor">
          <div class="notes-editor-empty__illustration" aria-hidden="true">✍️</div>
          <h2>Choose a note or start writing</h2>
          <p>Your notes stay saved in this browser.</p>
          <AppButton @click="startNewNote">
            <Plus :size="17" aria-hidden="true" />
            Write a note
          </AppButton>
        </section>
      </div>

      <Transition name="notes-toast">
        <div v-if="toastMessage" class="notes-toast" role="status" aria-live="polite">
          <span>{{ toastMessage }}</span>
          <AppButton
            variant="ghost"
            icon-only
            aria-label="Dismiss notification"
            @click="clearToast"
          >
            <X :size="17" aria-hidden="true" />
          </AppButton>
        </div>
      </Transition>

      <AppModal
        :open="isDeleteConfirmOpen"
        title="Delete this note?"
        :description="`“${noteToDelete?.title || 'This note'}” will be permanently deleted.`"
        @close="closeDeleteDialog"
      >
        <template #footer>
          <AppButton variant="secondary" @click="closeDeleteDialog">Keep note</AppButton>
          <AppButton variant="danger" :loading="isDeleting" @click="deleteNote">
            Delete note
          </AppButton>
        </template>
      </AppModal>
    </main>
  </AppShell>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Plus, X } from '@lucide/vue'
import AppShell from '@/components/AppShell.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppPageHeader from '@/components/ui/AppPageHeader.vue'
import NoteEditor from '@/components/notes/NoteEditor.vue'
import NotesList from '@/components/notes/NotesList.vue'
import NoteToolbar from '@/components/notes/NoteToolbar.vue'
import { useNotes } from '@/composables/useNotes'
import { localData, type Course, type Note } from '@/services/localData'

const route = useRoute()
const router = useRouter()
const workspace = useNotes(route, router)
const {
  notes,
  draft,
  searchQuery,
  activeFilter,
  sortOrder,
  visibleNotes,
  saveState,
  pageError,
  loadNotes,
  updateDraft,
  flushSave,
  retrySave,
  selectNote: selectNoteInUrl,
  moveSelection,
  startNewNote: createNoteDraft,
  exitEditor,
  togglePinned: toggleNotePinned,
  deleteNote: removeNote,
} = workspace

const courses = ref<Course[]>([])
const notesList = ref<InstanceType<typeof NotesList> | null>(null)
const noteEditor = ref<InstanceType<typeof NoteEditor> | null>(null)
const focusMode = ref(false)
const isDeleteConfirmOpen = ref(false)
const isDeleting = ref(false)
const noteToDelete = ref<Note | null>(null)
const toastMessage = ref('')
const editorOpenOnMobile = computed(() => Boolean(route.query.note || route.query.create))
const allNotes = computed(() => {
  if (!draft.value || draft.value.id > 0) return notes.value
  return [{ ...draft.value }, ...notes.value]
})
let toastTimer: ReturnType<typeof setTimeout> | undefined

function loadData() {
  loadNotes()
  try {
    courses.value = localData.courses.list()
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Could not load courses.'
    console.error('Failed to load note course options:', error)
  }
}

async function startNewNote(courseId?: number) {
  createNoteDraft(courseId)
  focusMode.value = false
  await nextTick()
  noteEditor.value?.focusTitle()
}

function selectNote(note: Note) {
  if (note.id < 0) return
  selectNoteInUrl(note.id)
}

function togglePinned(note: Note) {
  if (toggleNotePinned(note)) showToast(note.pinned ? 'Note unpinned' : 'Note pinned')
}

function requestDelete(note: Note) {
  noteToDelete.value = note
  isDeleteConfirmOpen.value = true
}

function closeDeleteDialog() {
  if (isDeleting.value) return
  isDeleteConfirmOpen.value = false
  noteToDelete.value = null
}

function deleteNote() {
  if (!noteToDelete.value) return
  isDeleting.value = true
  if (removeNote(noteToDelete.value.id)) {
    closeDeleteDialog()
    showToast('Note deleted')
  }
  isDeleting.value = false
}

function clearFilters() {
  searchQuery.value = ''
  activeFilter.value = 'all'
}

function toggleFocusMode() {
  focusMode.value = !focusMode.value
}

function handleKeyboard(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLocaleLowerCase() === 's') {
    event.preventDefault()
    flushSave()
    return
  }
  if (event.key === 'Escape' && focusMode.value) {
    focusMode.value = false
    return
  }
  const target = event.target
  const typing =
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  if (typing || isDeleteConfirmOpen.value) return
  if (event.key === '/') {
    event.preventDefault()
    notesList.value?.focusSearch()
  } else if (event.key.toLocaleLowerCase() === 'n') {
    event.preventDefault()
    void startNewNote()
  } else if (event.key === 'ArrowDown') {
    event.preventDefault()
    moveSelection(1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    moveSelection(-1)
  }
}

async function copyNote() {
  if (!draft.value) return
  try {
    await navigator.clipboard.writeText(`${draft.value.title}\n\n${draft.value.content}`)
    showToast('Note copied')
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Could not copy this note.'
    console.error('Failed to copy note:', error)
  }
}

function downloadNote() {
  if (!draft.value) return
  try {
    const blob = new Blob([draft.value.content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${safeFilename(draft.value.title || 'Untitled note')}.txt`
    link.click()
    URL.revokeObjectURL(url)
    showToast('Text file downloaded')
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Could not download this note.'
    console.error('Failed to download note:', error)
  }
}

function safeFilename(value: string) {
  return value.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-').trim() || 'note'
}

function showToast(message: string) {
  clearTimeout(toastTimer)
  toastMessage.value = message
  toastTimer = setTimeout(() => {
    toastMessage.value = ''
  }, 3000)
}

function clearToast() {
  clearTimeout(toastTimer)
  toastMessage.value = ''
}

watch(focusMode, (enabled) => {
  document.body.classList.toggle('notes-focus-mode', enabled)
})

onMounted(() => {
  loadData()
  document.addEventListener('keydown', handleKeyboard)
})
onUnmounted(() => {
  document.body.classList.remove('notes-focus-mode')
  document.removeEventListener('keydown', handleKeyboard)
  clearToast()
})
</script>
