<template>
  <div class="tour-notes-demo">
    <aside class="tour-notes-list" aria-label="Sample notes">
      <header><strong>Notes</strong><Search :size="15" aria-hidden="true" /></header>
      <button
        v-for="note in demoNotes"
        :key="note.id"
        type="button"
        :class="{ 'is-active': selectedId === note.id }"
        @click="selectNote(note.id)"
      >
        <strong>{{ note.title }}</strong>
        <small>{{ note.content.slice(0, 48) }}…</small>
      </button>
    </aside>
    <section class="tour-note-editor" aria-label="Sample note editor">
      <header>
        <input v-model="title" aria-label="Note title" />
        <span class="tour-note-saved"><Check :size="13" /> {{ savedMessage }}</span>
      </header>
      <textarea v-model="content" aria-label="Note content" />
      <footer>
        <span>{{ wordCount }} words</span>
        <span><BookOpen :size="13" /> Cell Biology</span>
      </footer>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { BookOpen, Check, Search } from '@lucide/vue'
import { demoNotes } from '@/components/landing/demoData'

const selectedId = ref(demoNotes[0].id)
const title = ref(demoNotes[0].title)
const content = ref(demoNotes[0].content)
const savedMessage = ref('Saved just now')
const wordCount = computed(() => content.value.trim().split(/\s+/).filter(Boolean).length)
let saveTimeout: number | undefined

watch([title, content], () => {
  savedMessage.value = 'Saving…'
  if (saveTimeout !== undefined) window.clearTimeout(saveTimeout)
  saveTimeout = window.setTimeout(() => {
    savedMessage.value = 'Saved just now'
  }, 450)
})

function selectNote(id: string) {
  const note = demoNotes.find((item) => item.id === id)
  if (!note) return
  selectedId.value = id
  title.value = note.title
  content.value = note.content
  savedMessage.value = 'Saved just now'
}
onBeforeUnmount(() => {
  if (saveTimeout !== undefined) window.clearTimeout(saveTimeout)
})
</script>
