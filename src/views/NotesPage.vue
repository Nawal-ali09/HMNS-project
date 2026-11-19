<template>
  <AppShell>
    <div class="notes-page">
      <AppPageHeader
        title="Notes"
        subtitle="Capture ideas and keep useful details easy to find."
      >
        <template #actions>
          <AppButton @click="openNoteModal()">
            <Plus :size="17" aria-hidden="true" />
            New note
          </AppButton>
        </template>
      </AppPageHeader>

      <p v-if="pageError" class="notes-error" role="alert">
        {{ pageError }}
        <AppButton variant="ghost" @click="fetchNotes">Try again</AppButton>
      </p>

      <div class="notes-toolbar">
        <SearchField
          v-model="searchQuery"
          placeholder="Search notes"
          label="Search notes"
        />
        <span>{{ filteredNotes.length }} {{ filteredNotes.length === 1 ? 'note' : 'notes' }}</span>
      </div>

      <div v-if="filteredNotes.length" class="notes-grid">
        <AppCard v-for="note in filteredNotes" :key="note.id" class="note-card">
          <div class="note-card__header">
            <button
              class="note-card__title"
              type="button"
              :aria-label="`Edit ${note.title}`"
              @click="openNoteModal(note)"
            >
              {{ note.title }}
            </button>
            <div class="note-card__actions">
              <AppButton
                variant="ghost"
                icon-only
                :aria-label="`Edit ${note.title}`"
                @click="openNoteModal(note)"
              >
                <Pencil :size="17" aria-hidden="true" />
              </AppButton>
              <AppButton
                variant="ghost"
                icon-only
                :aria-label="`Delete ${note.title}`"
                @click="requestDelete(note)"
              >
                <Trash2 :size="17" aria-hidden="true" />
              </AppButton>
            </div>
          </div>
          <p class="note-card__preview">{{ note.content }}</p>
        </AppCard>
      </div>

      <AppCard v-else class="notes-empty">
        <AppEmptyState
          :title="notes.length ? 'No matching notes' : 'No notes yet'"
          :description="
            notes.length
              ? 'Try another search to find the note you need.'
              : 'Save a thought, reminder, or useful detail for later.'
          "
        >
          <template #icon><NotebookPen :size="23" aria-hidden="true" /></template>
          <template #action>
            <AppButton
              v-if="notes.length && searchQuery"
              variant="secondary"
              @click="searchQuery = ''"
            >
              Clear search
            </AppButton>
            <AppButton v-else @click="openNoteModal()">
              <Plus :size="17" aria-hidden="true" />
              Create a note
            </AppButton>
          </template>
        </AppEmptyState>
      </AppCard>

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
        :open="showNoteModal"
        :title="isEditing ? 'Edit note' : 'New note'"
        description="Write it down now so you can find it when you need it."
        @close="closeNoteModal"
      >
        <form class="note-form" @submit.prevent="saveNote">
          <p v-if="formError" class="notes-error" role="alert">{{ formError }}</p>
          <AppField for-id="note-title" label="Title" required>
            <AppInput
              id="note-title"
              v-model="newTitle"
              placeholder="Give your note a title"
              required
              maxlength="120"
            />
          </AppField>
          <AppField for-id="note-content" label="Note" required>
            <AppTextarea
              id="note-content"
              v-model="newContent"
              placeholder="Start writing…"
              required
              :rows="8"
            />
          </AppField>
          <div class="note-form__footer">
            <span>{{ newContent.length }} characters</span>
            <div class="note-form__actions">
              <AppButton variant="secondary" type="button" @click="closeNoteModal">
                Cancel
              </AppButton>
              <AppButton type="submit" :loading="isSaving">
                {{ isEditing ? 'Save changes' : 'Save note' }}
              </AppButton>
            </div>
          </div>
        </form>
      </AppModal>

      <AppModal
        :open="isDeleteConfirmOpen"
        title="Delete this note?"
        :description="`“${selectedNote?.title || 'This note'}” will be permanently deleted.`"
        @close="closeDeleteDialog"
      >
        <template #footer>
          <AppButton variant="secondary" @click="closeDeleteDialog">Keep note</AppButton>
          <AppButton variant="danger" :loading="isDeleting" @click="deleteNote">
            Delete note
          </AppButton>
        </template>
      </AppModal>
    </div>
  </AppShell>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { NotebookPen, Pencil, Plus, Trash2, X } from '@lucide/vue'
import AppShell from '@/components/AppShell.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import AppField from '@/components/ui/AppField.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppPageHeader from '@/components/ui/AppPageHeader.vue'
import AppTextarea from '@/components/ui/AppTextarea.vue'
import SearchField from '@/components/ui/SearchField.vue'
import { localData, type Note } from '@/services/localData'

const route = useRoute()
const router = useRouter()
const notes = ref<Note[]>([])
const searchQuery = ref('')
const showNoteModal = ref(false)
const isEditing = ref(false)
const isSaving = ref(false)
const isDeleting = ref(false)
const isDeleteConfirmOpen = ref(false)
const editNoteId = ref<number | null>(null)
const selectedNote = ref<Note | null>(null)
const newTitle = ref('')
const newContent = ref('')
const formError = ref('')
const pageError = ref('')
const toastMessage = ref('')
let toastTimer: ReturnType<typeof setTimeout> | undefined

const filteredNotes = computed(() => {
  const query = searchQuery.value.trim().toLocaleLowerCase()
  if (!query) return notes.value
  return notes.value.filter((note) =>
    `${note.title} ${note.content}`.toLocaleLowerCase().includes(query),
  )
})

function fetchNotes() {
  try {
    notes.value = localData.notes.list()
    pageError.value = ''
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Could not load notes from storage.'
    console.error('Failed to load notes:', error)
  }
}

function openNoteModal(note?: Note) {
  formError.value = ''
  if (note) {
    isEditing.value = true
    editNoteId.value = note.id
    newTitle.value = note.title
    newContent.value = note.content
  } else {
    isEditing.value = false
    editNoteId.value = null
    newTitle.value = ''
    newContent.value = ''
  }
  showNoteModal.value = true
}

function closeNoteModal() {
  showNoteModal.value = false
  isEditing.value = false
  editNoteId.value = null
  newTitle.value = ''
  newContent.value = ''
  formError.value = ''
}

function saveNote() {
  const title = newTitle.value.trim()
  const content = newContent.value.trim()
  if (!title || !content) {
    formError.value = 'Add a title and some note content before saving.'
    return
  }

  isSaving.value = true
  formError.value = ''
  try {
    if (isEditing.value && editNoteId.value !== null) {
      const updated = localData.notes.update(editNoteId.value, { title, content })
      if (!updated) throw new Error('This note is no longer available.')
      showToast('Note updated')
    } else {
      localData.notes.add({ title, content })
      showToast('Note saved')
    }
    notes.value = localData.notes.list()
    closeNoteModal()
  } catch (error) {
    formError.value = error instanceof Error ? error.message : 'Could not save this note.'
    console.error('Failed to save note:', error)
  } finally {
    isSaving.value = false
  }
}

function requestDelete(note: Note) {
  selectedNote.value = note
  isDeleteConfirmOpen.value = true
}

function closeDeleteDialog() {
  if (isDeleting.value) return
  isDeleteConfirmOpen.value = false
  selectedNote.value = null
}

function deleteNote() {
  if (!selectedNote.value) return
  isDeleting.value = true
  try {
    localData.notes.delete(selectedNote.value.id)
    notes.value = localData.notes.list()
    isDeleteConfirmOpen.value = false
    selectedNote.value = null
    showToast('Note deleted')
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Could not delete this note.'
    console.error('Failed to delete note:', error)
  } finally {
    isDeleting.value = false
  }
}

function showToast(message: string) {
  clearTimeout(toastTimer)
  toastMessage.value = message
  toastTimer = setTimeout(() => {
    toastMessage.value = ''
  }, 3500)
}

function clearToast() {
  clearTimeout(toastTimer)
  toastMessage.value = ''
}

watch(
  () => route.query.create,
  (shouldCreate) => {
    if (!shouldCreate) return
    openNoteModal()
    const query = { ...route.query }
    delete query.create
    router.replace({ path: route.path, query })
  },
  { immediate: true },
)

onMounted(fetchNotes)
onUnmounted(clearToast)
</script>

<style scoped>
.notes-page {
  display: grid;
  gap: var(--space-6);
  width: 100%;
  min-width: 0;
  padding-bottom: var(--space-8);
}

.notes-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.notes-toolbar > :first-child {
  width: min(100%, 28rem);
}

.notes-toolbar > span {
  color: var(--color-text-muted);
  font-size: var(--text-small);
  white-space: nowrap;
}

.notes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr));
  align-items: start;
  gap: var(--space-4);
}

.note-card {
  display: grid;
  min-width: 0;
  gap: var(--space-3);
  padding: var(--space-4);
}

.note-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-2);
}

.note-card__title {
  min-width: 0;
  padding: var(--space-2) 0;
  border: 0;
  background: transparent;
  color: var(--color-text);
  font: inherit;
  font-size: var(--text-h3);
  font-weight: 600;
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;
}

.note-card__title:hover {
  color: var(--color-accent);
}

.note-card__title:focus-visible {
  border-radius: var(--radius-control);
  outline: 2px solid var(--color-accent);
  outline-offset: var(--space-1);
}

.note-card__actions {
  display: flex;
  flex: 0 0 auto;
  gap: var(--space-1);
}

.note-card__preview {
  display: -webkit-box;
  overflow: hidden;
  margin: 0;
  color: var(--color-text-secondary);
  font-size: var(--text-body);
  line-height: 1.6;
}

.notes-empty {
  display: grid;
  min-height: 15rem;
  place-items: center;
}

.notes-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-danger);
  border-radius: var(--radius-control);
  background: var(--color-danger-soft);
  color: var(--color-danger);
}

.note-form {
  display: grid;
  gap: var(--space-4);
}

.note-form__footer,
.note-form__actions {
  display: flex;
  align-items: center;
}

.note-form__footer {
  justify-content: space-between;
  gap: var(--space-3);
  margin-top: var(--space-2);
}

.note-form__footer > span {
  color: var(--color-text-muted);
  font-size: var(--text-small);
}

.note-form__actions {
  justify-content: flex-end;
  gap: var(--space-2);
}

.notes-toast {
  position: fixed;
  right: var(--space-6);
  bottom: var(--space-6);
  z-index: 20;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3) var(--space-2) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-popover);
}

.notes-toast-enter-active,
.notes-toast-leave-active {
  transition:
    opacity var(--duration-fast) ease,
    transform var(--duration-fast) ease;
}

.notes-toast-enter-from,
.notes-toast-leave-to {
  transform: translateY(var(--space-2));
  opacity: 0;
}

@media (max-width: 40rem) {
  .notes-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .notes-toolbar > :first-child {
    width: 100%;
  }

  .notes-toolbar > span {
    align-self: flex-end;
  }

  .note-form__footer {
    align-items: flex-start;
    flex-direction: column;
  }

  .note-form__actions {
    width: 100%;
  }

  .note-form__actions > * {
    flex: 1;
  }

  .notes-error {
    align-items: flex-start;
    flex-direction: column;
  }

  .notes-toast {
    right: var(--space-3);
    bottom: calc(var(--space-12) + var(--space-4));
    left: var(--space-3);
    justify-content: space-between;
  }
}
</style>
