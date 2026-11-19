<template>
  <AppShell>
    <div class="resources-page">
      <AppPageHeader
        title="Resources"
        subtitle="Keep your course PDFs and study materials close at hand."
      >
        <template #actions>
          <AppButton :disabled="isUploading" @click="openFilePicker">
            <Upload :size="17" aria-hidden="true" />
            Upload PDF
          </AppButton>
        </template>
      </AppPageHeader>

      <p v-if="pageError" class="resource-error" role="alert">
        {{ pageError }}
        <AppButton variant="ghost" @click="fetchResources">Try again</AppButton>
      </p>

      <AppCard
        class="resource-dropzone"
        :class="{ 'resource-dropzone--active': isDragging, 'resource-dropzone--busy': isUploading }"
        @dragenter.prevent="isDragging = true"
        @dragover.prevent="isDragging = true"
        @dragleave.prevent="isDragging = false"
        @drop.prevent="handleDrop"
      >
        <div class="resource-dropzone__icon" aria-hidden="true">
          <FileUp :size="24" />
        </div>
        <div class="resource-dropzone__copy">
          <h2>Drop a PDF here to upload</h2>
          <p id="resource-upload-help">PDF files are saved in this browser on your device.</p>
        </div>
        <input
          id="resource-file-input"
          ref="fileInput"
          class="resource-file-input"
          type="file"
          accept="application/pdf,.pdf"
          aria-label="Choose a PDF file"
          aria-describedby="resource-upload-help"
          hidden
          :disabled="isUploading"
          @change="handleFileSelection"
        />
        <AppButton variant="secondary" :disabled="isUploading" @click="openFilePicker">
          Browse files
        </AppButton>
        <div v-if="isUploading" class="resource-upload-progress">
          <div
            class="resource-upload-progress__bar"
            role="progressbar"
            :aria-valuenow="uploadProgress"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label="PDF upload progress"
          >
            <span :style="{ width: `${uploadProgress}%` }" />
          </div>
          <p>Saving PDF… {{ uploadProgress }}%</p>
        </div>
        <p v-if="uploadError" class="resource-error" role="alert">{{ uploadError }}</p>
      </AppCard>

      <div class="resource-list-header">
        <div>
          <h2>Your files</h2>
          <p>{{ filteredResources.length }} {{ filteredResources.length === 1 ? 'PDF' : 'PDFs' }}</p>
        </div>
        <SearchField
          v-model="searchQuery"
          class="resource-search"
          placeholder="Search resources"
          label="Search PDF resources"
        />
      </div>

      <div v-if="filteredResources.length" class="resource-grid">
        <AppCard
          v-for="resource in filteredResources"
          :key="resource.id"
          class="resource-card"
        >
          <div class="resource-card__icon" aria-hidden="true">
            <FileText :size="22" />
          </div>
          <div class="resource-card__copy">
            <h3 :title="resource.name">{{ resource.name }}</h3>
            <p>{{ formatFileSize(resource) }} <span aria-hidden="true">·</span> {{ formatDate(resource.uploadedAt) }}</p>
          </div>
          <div class="resource-card__actions">
            <a
              class="ui-button ui-button--secondary"
              :href="resource.url"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="`View ${resource.name}`"
            >
              <Eye :size="16" aria-hidden="true" />
              View
            </a>
            <a
              class="ui-button ui-button--ghost"
              :href="resource.url"
              :download="resource.name"
              :aria-label="`Download ${resource.name}`"
            >
              <Download :size="16" aria-hidden="true" />
              Download
            </a>
            <AppButton
              variant="ghost"
              icon-only
              :aria-label="`Delete ${resource.name}`"
              @click="requestDelete(resource)"
            >
              <Trash2 :size="17" aria-hidden="true" />
            </AppButton>
          </div>
        </AppCard>
      </div>

      <AppCard v-else class="resource-empty">
        <AppEmptyState
          :title="resources.length ? 'No matching PDFs' : 'No resources yet'"
          :description="
            resources.length
              ? 'Try another search to find the file you need.'
              : 'Upload a course PDF and it will be ready whenever you need it.'
          "
        >
          <template #icon><FolderOpen :size="23" aria-hidden="true" /></template>
          <template #action>
            <AppButton v-if="resources.length" variant="secondary" @click="searchQuery = ''">
              Clear search
            </AppButton>
            <AppButton v-else :disabled="isUploading" @click="openFilePicker">
              <Upload :size="17" aria-hidden="true" />
              Upload a PDF
            </AppButton>
          </template>
        </AppEmptyState>
      </AppCard>

      <Transition name="resource-toast">
        <div v-if="toastMessage" class="resource-toast" role="status" aria-live="polite">
          <span>{{ toastMessage }}</span>
          <AppButton variant="ghost" icon-only aria-label="Dismiss notification" @click="clearToast">
            <X :size="17" aria-hidden="true" />
          </AppButton>
        </div>
      </Transition>

      <AppModal
        :open="isDeleteConfirmOpen"
        title="Delete this resource?"
        :description="`“${selectedResource?.name || 'This file'}” will be removed from this browser.`"
        @close="closeDeleteDialog"
      >
        <template #footer>
          <AppButton variant="secondary" @click="closeDeleteDialog">Keep file</AppButton>
          <AppButton variant="danger" :loading="isDeleting" @click="deleteResource">
            Delete resource
          </AppButton>
        </template>
      </AppModal>
    </div>
  </AppShell>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import {
  Download,
  Eye,
  FileText,
  FileUp,
  FolderOpen,
  Trash2,
  Upload,
  X,
} from '@lucide/vue'
import AppShell from '@/components/AppShell.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppPageHeader from '@/components/ui/AppPageHeader.vue'
import SearchField from '@/components/ui/SearchField.vue'
import { localData, type Resource } from '@/services/localData'

const resources = ref<Resource[]>([])
const fileInput = ref<HTMLInputElement | null>(null)
const searchQuery = ref('')
const isDragging = ref(false)
const isUploading = ref(false)
const isDeleting = ref(false)
const isDeleteConfirmOpen = ref(false)
const uploadProgress = ref(0)
const uploadError = ref('')
const pageError = ref('')
const toastMessage = ref('')
const selectedResource = ref<Resource | null>(null)
let toastTimer: ReturnType<typeof setTimeout> | undefined

const filteredResources = computed(() => {
  const query = searchQuery.value.trim().toLocaleLowerCase()
  return resources.value.filter((resource) => resource.name.toLocaleLowerCase().includes(query))
})

function fetchResources() {
  try {
    resources.value = localData.resources.list()
    pageError.value = ''
  } catch (error) {
    pageError.value =
      error instanceof Error ? error.message : 'Could not load PDFs from browser storage.'
    console.error('Failed to load PDF resources:', error)
  }
}

function openFilePicker() {
  if (!isUploading.value) fileInput.value?.click()
}

function handleFileSelection(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) void uploadFile(file)
  input.value = ''
}

function handleDrop(event: DragEvent) {
  isDragging.value = false
  if (isUploading.value) return
  const file = event.dataTransfer?.files[0]
  if (file) void uploadFile(file)
}

async function uploadFile(file: File) {
  uploadError.value = ''
  if (file.type !== 'application/pdf' && !file.name.toLocaleLowerCase().endsWith('.pdf')) {
    uploadError.value = 'Choose a PDF file to upload.'
    return
  }

  isUploading.value = true
  uploadProgress.value = 0
  try {
    const data = await readFileAsDataUrl(file)
    localData.resources.add(file.name, data, {
      size: file.size,
      uploadedAt: new Date().toISOString(),
    })
    fetchResources()
    showToast('PDF uploaded')
  } catch (error) {
    uploadError.value = error instanceof Error ? error.message : 'Could not upload this PDF.'
    console.error('Failed to upload PDF:', error)
  } finally {
    isUploading.value = false
    uploadProgress.value = 0
  }
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onprogress = (event) => {
      if (event.lengthComputable) {
        uploadProgress.value = Math.min(99, Math.round((event.loaded / event.total) * 100))
      }
    }
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('The selected PDF could not be read.'))
        return
      }
      uploadProgress.value = 100
      resolve(reader.result)
    }
    reader.onerror = () => reject(reader.error || new Error('The selected PDF could not be read.'))
    reader.readAsDataURL(file)
  })
}

function requestDelete(resource: Resource) {
  selectedResource.value = resource
  isDeleteConfirmOpen.value = true
}

function closeDeleteDialog() {
  if (isDeleting.value) return
  isDeleteConfirmOpen.value = false
  selectedResource.value = null
}

function deleteResource() {
  if (!selectedResource.value) return
  isDeleting.value = true
  try {
    localData.resources.delete(selectedResource.value.id)
    fetchResources()
    isDeleteConfirmOpen.value = false
    selectedResource.value = null
    showToast('PDF deleted')
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Could not delete this PDF.'
    console.error('Failed to delete PDF:', error)
  } finally {
    isDeleting.value = false
  }
}

function formatFileSize(resource: Resource) {
  const bytes = resource.size ?? estimateDataSize(resource.data)
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`
}

function estimateDataSize(data: string) {
  const encoded = data.slice(data.indexOf(',') + 1)
  const padding = encoded.endsWith('==') ? 2 : encoded.endsWith('=') ? 1 : 0
  return Math.max(0, Math.floor((encoded.length * 3) / 4) - padding)
}

function formatDate(value?: string) {
  if (!value) return 'Date not recorded'
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return 'Date not recorded'
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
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

onMounted(fetchResources)
onUnmounted(clearToast)
</script>

<style scoped>
.resources-page {
  display: grid;
  gap: var(--space-6);
  width: 100%;
  min-width: 0;
  padding-bottom: var(--space-8);
}

.resource-dropzone {
  position: relative;
  display: flex;
  min-height: 10rem;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  border: 1px dashed var(--color-border-strong);
  background: var(--color-surface);
  transition:
    border-color var(--duration-fast) ease,
    background-color var(--duration-fast) ease;
}

.resource-dropzone--active {
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
}

.resource-dropzone--busy {
  opacity: 0.8;
}

.resource-dropzone__icon,
.resource-card__icon {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  border-radius: var(--radius-card);
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.resource-dropzone__icon {
  width: 3.5rem;
  height: 3.5rem;
}

.resource-dropzone__copy h2,
.resource-dropzone__copy p {
  margin: 0;
}

.resource-dropzone__copy h2,
.resource-list-header h2 {
  color: var(--color-text);
  font-size: var(--text-h3);
}

.resource-dropzone__copy p,
.resource-list-header p {
  margin-top: var(--space-1);
  color: var(--color-text-muted);
  font-size: var(--text-small);
}

.resource-upload-progress {
  position: absolute;
  right: var(--space-4);
  bottom: var(--space-3);
  left: var(--space-4);
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-3);
}

.resource-upload-progress__bar {
  height: var(--space-2);
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: var(--color-surface-muted);
}

.resource-upload-progress__bar span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--color-accent);
  transition: width var(--duration-fast) ease;
}

.resource-upload-progress p {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--text-small);
}

.resource-list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.resource-list-header h2,
.resource-list-header p {
  margin: 0;
}

.resource-list-header p {
  margin-top: var(--space-1);
}

.resource-search {
  width: min(100%, 22rem);
}

.resource-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
  gap: var(--space-4);
}

.resource-card {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-content: start;
  gap: var(--space-3);
  min-width: 0;
  padding: var(--space-4);
}

.resource-card__icon {
  width: 2.75rem;
  height: 2.75rem;
}

.resource-card__copy {
  min-width: 0;
}

.resource-card__copy h3 {
  overflow: hidden;
  margin: 0;
  color: var(--color-text);
  font-size: var(--text-h3);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.resource-card__copy p {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: var(--space-1) 0 0;
  color: var(--color-text-muted);
  font-size: var(--text-small);
}

.resource-card__actions {
  display: flex;
  grid-column: 1 / -1;
  align-items: center;
  gap: var(--space-2);
  border-top: 1px solid var(--color-border);
  padding-top: var(--space-3);
}

.resource-card__actions > a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-width: 0;
  text-decoration: none;
  white-space: nowrap;
}

.resource-card__actions > a:nth-child(2) {
  flex: 1;
}

.resource-empty {
  display: grid;
  min-height: 15rem;
  place-items: center;
}

.resource-error {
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

.resource-toast {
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

.resource-toast-enter-active,
.resource-toast-leave-active {
  transition:
    opacity var(--duration-fast) ease,
    transform var(--duration-fast) ease;
}

.resource-toast-enter-from,
.resource-toast-leave-to {
  transform: translateY(var(--space-2));
  opacity: 0;
}

@media (max-width: 40rem) {
  .resource-dropzone {
    min-height: 14rem;
    flex-direction: column;
    gap: var(--space-3);
    padding-bottom: var(--space-8);
    text-align: center;
  }

  .resource-dropzone__copy p {
    max-width: 18rem;
  }

  .resource-list-header {
    align-items: stretch;
    flex-direction: column;
    gap: var(--space-3);
  }

  .resource-search {
    width: 100%;
  }

  .resource-card__actions {
    gap: var(--space-1);
  }

  .resource-card__actions > a {
    padding-inline: var(--space-2);
    font-size: var(--text-small);
  }

  .resource-toast {
    right: var(--space-3);
    bottom: calc(var(--space-12) + var(--space-4));
    left: var(--space-3);
    justify-content: space-between;
  }
}
</style>
