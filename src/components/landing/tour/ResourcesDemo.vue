<template>
  <div class="tour-resources-demo">
    <header class="tour-resource-heading">
      <div>
        <small>PDF LIBRARY</small>
        <h3>Study materials</h3>
      </div>
      <StatusBadge tone="neutral">Sample files</StatusBadge>
    </header>
    <button
      class="tour-drop-zone"
      type="button"
      :class="{ 'is-dragging': dragActive, 'is-uploading': uploading }"
      @dragenter.prevent="dragActive = true"
      @dragover.prevent="dragActive = true"
      @dragleave.prevent="dragActive = false"
      @drop.prevent="simulateUpload"
      @click="simulateUpload"
    >
      <span class="tour-drop-zone__icon"><UploadCloud :size="20" aria-hidden="true" /></span>
      <strong>{{ uploading ? 'Adding a sample PDF…' : 'Drop a PDF here' }}</strong>
      <small>This preview animates only—no files are selected or saved.</small>
    </button>
    <div class="tour-resource-grid">
      <button
        v-for="file in files"
        :key="file.id"
        class="tour-pdf-card"
        type="button"
        :aria-label="`Open sample PDF ${file.name}`"
        @click="openReader(file)"
      >
        <span class="tour-pdf-cover"><i /><i /><i /><b>PDF</b></span>
        <strong>{{ file.name }}</strong>
        <small>{{ file.size }} · {{ file.course }}</small>
      </button>
    </div>
    <div v-if="activeFile" class="tour-reader-scrim" @click.self="closeReader">
      <section
        class="tour-reader"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="`tour-reader-title-${activeFile.id}`"
        @keydown.esc="closeReader"
      >
        <header>
          <div>
            <FileText :size="17" aria-hidden="true" />
            <strong :id="`tour-reader-title-${activeFile.id}`">{{ activeFile.name }}</strong>
          </div>
          <button type="button" aria-label="Close PDF preview" @click="closeReader">
            <X :size="17" aria-hidden="true" />
          </button>
        </header>
        <div class="tour-reader__page" aria-label="Illustrated sample PDF page">
          <span class="tour-reader__page-mark">HMNS · STUDY NOTES</span>
          <h4>{{ activeFile.course }}</h4>
          <p>Chapter overview</p>
          <i /><i /><i /><i /><i />
          <span class="tour-reader__page-number">1 / 12</span>
        </div>
      </section>
    </div>
    <p class="visually-hidden" aria-live="polite">{{ announcement }}</p>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { FileText, UploadCloud, X } from '@lucide/vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import { demoResources } from '@/components/landing/demoData'

type DemoFile = (typeof demoResources)[number]
const files = ref(demoResources.map((file) => ({ ...file })))
const activeFile = ref<DemoFile | null>(null)
const dragActive = ref(false)
const uploading = ref(false)
const announcement = ref('')
let uploadTimeout: number | undefined
let returnFocus: HTMLElement | null = null

function openReader(file: DemoFile) {
  returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  activeFile.value = file
}
function closeReader() {
  activeFile.value = null
  returnFocus?.focus()
  returnFocus = null
}
function handleEscape(event: KeyboardEvent) {
  if (event.key === 'Escape' && activeFile.value) closeReader()
}
function simulateUpload() {
  dragActive.value = false
  if (uploading.value) return
  uploading.value = true
  announcement.value = 'Adding a sample PDF. No real file is read.'
  if (uploadTimeout !== undefined) window.clearTimeout(uploadTimeout)
  uploadTimeout = window.setTimeout(() => {
    uploading.value = false
    announcement.value = 'Sample PDF added to the preview.'
  }, 700)
}
window.addEventListener('keydown', handleEscape)
onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleEscape)
  if (uploadTimeout !== undefined) window.clearTimeout(uploadTimeout)
})
</script>
