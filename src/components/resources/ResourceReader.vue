<template>
  <Teleport to="body">
    <Transition name="reader-overlay">
      <div v-if="resource" class="reader-backdrop" @click.self="emit('close')">
        <section
          ref="dialog"
          class="resource-reader"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reader-title"
          tabindex="-1"
          @keydown="handleKeydown"
        >
          <header class="resource-reader__topbar">
            <div class="resource-reader__identity">
              <button
                class="reader-icon-button"
                :aria-label="`Previous PDF`"
                :disabled="!canPrevious"
                @click="emit('previous')"
              >
                <ChevronLeft :size="19" />
              </button>
              <div class="resource-reader__title">
                <h2 id="reader-title">{{ resource.name }}</h2>
                <StatusBadge v-if="course" :label="course.title" :tone="courseTone" />
              </div>
              <button
                class="reader-icon-button"
                aria-label="Next PDF"
                :disabled="!canNext"
                @click="emit('next')"
              >
                <ChevronRight :size="19" />
              </button>
            </div>
            <nav class="resource-reader__actions" aria-label="PDF actions">
              <button
                class="reader-icon-button"
                :aria-label="resource.starred ? 'Unstar PDF' : 'Star PDF'"
                @click="emit('star')"
              >
                <Star :size="18" :fill="resource.starred ? 'currentColor' : 'none'" />
              </button>
              <a
                class="reader-icon-button"
                :href="resource.url"
                :download="resource.name"
                :aria-label="`Download ${resource.name}`"
                ><Download :size="18"
              /></a>
              <button
                class="reader-icon-button reader-icon-button--danger"
                aria-label="Delete PDF"
                @click="emit('delete')"
              >
                <Trash2 :size="18" />
              </button>
              <button
                class="reader-icon-button"
                aria-label="Close PDF reader"
                @click="emit('close')"
              >
                <X :size="19" />
              </button>
            </nav>
          </header>
          <div
            class="resource-reader__layout"
            :class="{ 'resource-reader__layout--wide': !notesOpen }"
          >
            <main class="resource-reader__document">
              <div v-if="error" class="resource-reader__error" role="alert">
                <FileWarning :size="34" aria-hidden="true" />
                <h3>PDF preview unavailable</h3>
                <p>{{ error }}</p>
                <a
                  class="ui-button ui-button--secondary"
                  :href="resource.url"
                  :download="resource.name"
                  >Download PDF</a
                >
                <AppButton variant="danger" @click="emit('delete')">Delete file</AppButton>
              </div>
              <iframe v-else-if="pdfUrl" :src="pdfUrl" :title="`PDF preview: ${resource.name}`" />
            </main>
            <aside v-if="notesOpen" class="resource-reader__notes" aria-label="Course notes">
              <header>
                <div>
                  <h3>Course notes</h3>
                  <span>{{ course?.title ?? 'No course assigned' }}</span>
                </div>
                <button
                  class="reader-icon-button"
                  aria-label="Collapse notes panel"
                  @click="notesOpen = false"
                >
                  <PanelRightClose :size="18" />
                </button>
              </header>
              <div v-if="notes.length" class="resource-reader__note-list">
                <article v-for="note in notes" :key="note.id">
                  <strong>{{ note.title }}</strong>
                  <p>{{ note.content }}</p>
                </article>
              </div>
              <p v-else class="resource-reader__notes-empty">No notes linked to this course yet.</p>
              <RouterLink
                class="ui-button ui-button--secondary"
                :to="{
                  path: '/notes',
                  query: { create: '1', ...(course ? { course: String(course.id) } : {}) },
                }"
                >Add note about this file</RouterLink
              >
            </aside>
            <button
              v-else
              class="resource-reader__expand"
              aria-label="Expand notes panel"
              @click="notesOpen = true"
            >
              <PanelRightOpen :size="18" /> Notes
            </button>
          </div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileWarning,
  PanelRightClose,
  PanelRightOpen,
  Star,
  Trash2,
  X,
} from '@lucide/vue'
import { RouterLink } from 'vue-router'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import type { Course, Note, Resource } from '@/services/localData'

const props = defineProps<{
  resource: Resource | null
  course?: Course
  notes: Note[]
  pdfUrl: string
  error: string
  canPrevious: boolean
  canNext: boolean
}>()
const emit = defineEmits<{ close: []; previous: []; next: []; star: []; delete: [] }>()
const dialog = ref<HTMLElement | null>(null)
const notesOpen = ref(true)
const courseTone = computed(() => {
  const tones: Record<string, 'accent' | 'info' | 'success' | 'warning' | 'danger' | 'neutral'> = {
    info: 'info',
    success: 'success',
    warning: 'warning',
    danger: 'danger',
    neutral: 'neutral',
  }
  return tones[props.course?.color ?? ''] ?? 'accent'
})

watch(
  () => props.resource?.id,
  async (id) => {
    if (id) {
      await nextTick()
      dialog.value?.focus()
    }
  },
  { immediate: true },
)

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
    return
  }
  if (event.key !== 'Tab' || !dialog.value) return
  const focusable = [
    ...dialog.value.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], iframe'),
  ]
  if (!focusable.length) return
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}
</script>

<style scoped>
.reader-backdrop {
  position: fixed;
  z-index: 90;
  display: grid;
  padding: var(--space-4);
  background: color-mix(in srgb, #000 68%, transparent);
  inset: 0;
}
.resource-reader {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-popover);
}
.resource-reader__topbar {
  display: flex;
  min-height: 4.25rem;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-4);
  border-bottom: 1px solid var(--color-border);
}
.resource-reader__identity,
.resource-reader__actions,
.resource-reader__title {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: var(--space-2);
}
.resource-reader__title {
  flex-wrap: wrap;
}
.resource-reader__title h2 {
  overflow: hidden;
  max-width: min(45vw, 32rem);
  margin: 0;
  font-size: var(--text-h3);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.reader-icon-button {
  display: grid;
  flex: 0 0 auto;
  width: 2.5rem;
  height: 2.5rem;
  place-items: center;
  border: 0;
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--color-text-secondary);
  cursor: pointer;
}
.reader-icon-button:hover:not(:disabled) {
  background: var(--color-surface-hover);
  color: var(--color-text);
}
.reader-icon-button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.reader-icon-button[aria-label^='Star'],
.reader-icon-button[aria-label^='Unstar'] {
  color: var(--color-warning);
}
.reader-icon-button--danger {
  color: var(--color-danger);
}
.resource-reader__layout {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(16rem, 22rem);
  min-height: 0;
}
.resource-reader__layout--wide {
  grid-template-columns: minmax(0, 1fr);
}
.resource-reader__document {
  display: grid;
  min-width: 0;
  min-height: 0;
  place-items: center;
  background: var(--color-surface-muted);
}
.resource-reader__document iframe {
  width: 100%;
  max-width: 100%;
  height: 100%;
  min-height: 0;
  border: 0;
  background: white;
}
.resource-reader__notes {
  display: flex;
  min-height: 0;
  flex-direction: column;
  gap: var(--space-3);
  overflow: auto;
  padding: var(--space-4);
  border-left: 1px solid var(--color-border);
  background: var(--color-surface);
}
.resource-reader__notes header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-2);
}
.resource-reader__notes h3,
.resource-reader__notes header span {
  margin: 0;
}
.resource-reader__notes header span,
.resource-reader__notes-empty {
  color: var(--color-text-muted);
  font-size: var(--text-small);
}
.resource-reader__note-list {
  display: grid;
  gap: var(--space-2);
}
.resource-reader__note-list article {
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
}
.resource-reader__note-list p {
  display: -webkit-box;
  overflow: hidden;
  margin: var(--space-2) 0 0;
  color: var(--color-text-secondary);
  font-size: var(--text-small);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
}
.resource-reader__notes-empty {
  margin: 0;
}
.resource-reader__expand {
  position: absolute;
  top: var(--space-3);
  right: var(--space-3);
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
}
.resource-reader__error {
  display: grid;
  max-width: 28rem;
  justify-items: center;
  gap: var(--space-3);
  padding: var(--space-6);
  text-align: center;
}
.resource-reader__error h3,
.resource-reader__error p {
  margin: 0;
}
.resource-reader__error p {
  color: var(--color-text-muted);
}
.reader-overlay-enter-active,
.reader-overlay-leave-active {
  transition:
    opacity var(--duration-fast) ease,
    transform var(--duration-fast) ease;
}
.reader-overlay-enter-from,
.reader-overlay-leave-to {
  opacity: 0;
}
.reader-overlay-enter-from .resource-reader,
.reader-overlay-leave-to .resource-reader {
  transform: scale(0.985);
}
.resource-reader {
  transition: transform var(--duration-fast) ease;
}
@media (max-width: 48rem) {
  .reader-backdrop {
    padding: 0;
  }
  .resource-reader {
    border-radius: 0;
  }
  .resource-reader__layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .resource-reader__notes {
    position: absolute;
    z-index: 2;
    top: 0;
    right: 0;
    bottom: 0;
    width: min(24rem, 88vw);
    border-left: 1px solid var(--color-border);
    box-shadow: var(--shadow-popover);
  }
  .resource-reader__layout--wide .resource-reader__notes {
    display: none;
  }
}
@media (max-width: 48rem) {
  .resource-reader__notes {
    top: auto;
    right: 0;
    bottom: 0;
    left: 0;
    width: 100%;
    max-height: 60dvh;
    border-top: 1px solid var(--color-border);
    border-left: 0;
    border-radius: var(--radius-panel) var(--radius-panel) 0 0;
  }
}
@media (max-width: 30rem) {
  .resource-reader__topbar {
    align-items: flex-start;
    padding-inline: var(--space-2);
  }
  .resource-reader__title h2 {
    max-width: 34vw;
    font-size: var(--text-small);
  }
  .resource-reader__actions {
    gap: 0;
  }
  .reader-icon-button {
    width: 2.75rem;
    height: 2.75rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .reader-overlay-enter-active,
  .reader-overlay-leave-active {
    transition: none;
  }
  .resource-reader {
    transition: none;
  }
}
</style>
