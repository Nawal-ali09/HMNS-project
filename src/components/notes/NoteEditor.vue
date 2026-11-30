<template>
  <section class="note-editor" aria-label="Note editor">
    <AppInput
      id="note-editor-title"
      ref="titleInput"
      class="note-editor__title"
      :model-value="note.title"
      placeholder="Untitled note"
      aria-label="Note title"
      maxlength="160"
      @update:model-value="$emit('update:title', String($event ?? ''))"
    />
    <textarea
      ref="contentInput"
      class="note-editor__content"
      :value="note.content"
      aria-label="Note content"
      enterkeyhint="enter"
      placeholder="Start writing…"
      rows="1"
      @input="handleInput"
      @keydown="handleKeydown"
    />
    <footer class="note-editor__footer">
      <span>{{ wordCount }} {{ wordCount === 1 ? 'word' : 'words' }}</span>
      <span>{{ note.content.length }} characters</span>
      <span class="note-editor__edited">Edited {{ relativeTime(note.updatedAt) }}</span>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import AppInput from '@/components/ui/AppInput.vue'
import type { NoteDraft } from '@/composables/useNotes'

const props = defineProps<{ note: NoteDraft }>()
const emit = defineEmits<{
  'update:title': [title: string]
  'update:content': [content: string]
}>()

const titleInput = ref<InstanceType<typeof AppInput> | null>(null)
const contentInput = ref<HTMLTextAreaElement | null>(null)
const wordCount = computed(() => {
  const words = props.note.content.trim().match(/\S+/g)
  return words?.length ?? 0
})

function focusTitle() {
  const root = titleInput.value?.$el as HTMLElement | undefined
  root?.querySelector<HTMLInputElement>('input')?.focus()
}

function resizeTextarea() {
  const textarea = contentInput.value
  if (!textarea) return
  textarea.style.height = 'auto'
  textarea.style.height = `${textarea.scrollHeight}px`
}

function handleInput(event: Event) {
  emit('update:content', (event.target as HTMLTextAreaElement).value)
  resizeTextarea()
}

async function replaceSelection(insert: string, selectionStart: number, selectionEnd: number) {
  const textarea = contentInput.value
  if (!textarea) return
  const value = props.note.content
  const updated = value.slice(0, selectionStart) + insert + value.slice(selectionEnd)
  emit('update:content', updated)
  await nextTick()
  resizeTextarea()
  textarea.focus()
  textarea.setSelectionRange(selectionStart, selectionStart + insert.length)
}

function handleKeydown(event: KeyboardEvent) {
  const textarea = contentInput.value
  if (!textarea) return
  if ((event.ctrlKey || event.metaKey) && ['b', 'i'].includes(event.key.toLocaleLowerCase())) {
    event.preventDefault()
    const marker = event.key.toLocaleLowerCase() === 'b' ? '**' : '*'
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selected = props.note.content.slice(start, end)
    const wrapped = `${marker}${selected}${marker}`
    void replaceSelection(wrapped, start, end)
    return
  }
  if (event.key !== 'Enter' || event.shiftKey) return
  const cursor = textarea.selectionStart
  if (cursor !== textarea.selectionEnd) return
  const lineStart = props.note.content.lastIndexOf('\n', cursor - 1) + 1
  const line = props.note.content.slice(lineStart, cursor)
  if (!line.startsWith('- ')) return
  event.preventDefault()
  if (line.trim() === '-') {
    void replaceSelection('\n', lineStart, cursor)
  } else {
    void replaceSelection('\n- ', cursor, cursor)
  }
}

function relativeTime(value?: string) {
  const time = value ? Date.parse(value) : Number.NaN
  if (!Number.isFinite(time)) return 'just now'
  const minutes = Math.max(0, Math.floor((Date.now() - time) / 60_000))
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  const days = Math.floor(hours / 24)
  return `${days} day${days === 1 ? '' : 's'} ago`
}

watch(
  () => [props.note.id, props.note.content],
  async () => {
    await nextTick()
    resizeTextarea()
  },
)
onMounted(resizeTextarea)

defineExpose({ focusTitle })
</script>
