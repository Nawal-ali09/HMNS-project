<template>
  <AppShell>
    <main class="resources-page" aria-label="Resources library">
      <AppPageHeader
        title="Resources"
        subtitle="Your visual library for course PDFs and study materials."
      >
        <template #actions>
          <AppButton @click="openFilePicker">
            <Upload :size="17" aria-hidden="true" />
            Upload PDFs
          </AppButton>
        </template>
      </AppPageHeader>

      <StorageMeter :usage="storageUsage" :resources="resources" />

      <section class="resource-toolbar" aria-label="Find and organize PDFs">
        <SearchField
          ref="searchComponent"
          v-model="searchQuery"
          class="resource-search"
          placeholder="Search by file name"
          label="Search PDF resources"
        />
        <div class="resource-filters" role="group" aria-label="Filter PDFs">
          <button
            v-for="chip in filterChips"
            :key="String(chip.value)"
            :aria-pressed="filter === chip.value"
            @click="selectFilter(chip.value)"
          >
            {{ chip.label }}
          </button>
        </div>
        <div class="resource-toolbar__controls">
          <label class="sr-only" for="resource-sort">Sort PDFs</label>
          <select id="resource-sort" v-model="sort" class="ui-field">
            <option value="newest">Newest</option>
            <option value="name">Name A–Z</option>
            <option value="size">Size</option>
            <option value="opened">Recently opened</option>
          </select>
          <div class="resource-view-switch" role="group" aria-label="Library layout">
            <button :aria-pressed="view === 'grid'" aria-label="Grid view" @click="view = 'grid'">
              <LayoutGrid :size="17" />
            </button>
            <button :aria-pressed="view === 'list'" aria-label="List view" @click="view = 'list'">
              <List :size="17" />
            </button>
          </div>
          <AppButton variant="secondary" @click="selectionMode = !selectionMode">
            {{ selectionMode ? 'Done selecting' : 'Select files' }}
          </AppButton>
        </div>
      </section>

      <section
        v-if="recentlyOpened.length && filter === 'all' && !searchQuery"
        class="continue-strip"
        aria-labelledby="continue-heading"
      >
        <div class="continue-strip__heading">
          <div>
            <h2 id="continue-heading">Continue where you left off</h2>
            <p>Your recently opened PDFs</p>
          </div>
        </div>
        <div class="continue-strip__items">
          <button
            v-for="resource in recentlyOpened"
            :key="resource.id"
            class="continue-strip__item"
            @click="openReader(resource)"
          >
            <span class="continue-strip__icon"><FileText :size="18" /></span>
            <span
              ><strong>{{ resource.name }}</strong
              ><small>{{ courseFor(resource)?.title ?? 'Unassigned' }}</small></span
            >
            <ChevronRight :size="16" aria-hidden="true" />
          </button>
        </div>
      </section>

      <UploadQueue :items="uploadQueue" />

      <section
        v-if="finishedUploadIds.length"
        class="assign-prompt"
        aria-label="Assign uploaded PDFs to a course"
      >
        <div>
          <strong>Uploads complete</strong><span>Optionally assign the new PDFs to a course.</span>
        </div>
        <CourseSelect
          v-model="assignCourseId"
          :courses="courses"
          id="uploaded-course-select"
          label="Assign to course"
        />
        <AppButton
          variant="secondary"
          :disabled="assignCourseId === null"
          @click="assignFinishedUploads"
          >Assign</AppButton
        >
        <AppButton variant="ghost" @click="finishedUploadIds = []">Skip</AppButton>
      </section>

      <section v-if="selectedIds.length" class="bulk-actions" aria-label="Bulk actions">
        <strong>{{ selectedIds.length }} selected</strong>
        <AppButton variant="danger" @click="requestBulkDelete"
          ><Trash2 :size="16" /> Delete</AppButton
        >
        <AppButton variant="secondary" @click="downloadSelected"
          ><Download :size="16" /> Download</AppButton
        >
        <CourseSelect
          v-model="bulkCourseId"
          :courses="courses"
          id="bulk-course-select"
          label="Assign to course"
        />
        <AppButton variant="secondary" :disabled="bulkCourseId === null" @click="assignSelected"
          >Assign</AppButton
        >
        <AppButton variant="ghost" @click="selectedIds = []">Clear</AppButton>
      </section>

      <section v-if="resources.length === 0" class="resource-empty resource-empty--drop">
        <div class="resource-empty__icon"><FileUp :size="30" aria-hidden="true" /></div>
        <h2>Drop your first PDF here</h2>
        <p>Keep readings, lecture notes and reference documents together in your browser.</p>
        <AppButton @click="openFilePicker"
          ><Upload :size="17" aria-hidden="true" /> Upload a PDF</AppButton
        >
      </section>
      <section v-else-if="visibleResources.length === 0" class="resource-empty">
        <AppEmptyState
          :title="searchQuery ? 'No matching files' : 'No PDFs in this filter'"
          :description="
            searchQuery
              ? 'Try another file name or clear the search.'
              : 'Upload a PDF and link it to this course.'
          "
        >
          <template #icon><SearchX :size="23" aria-hidden="true" /></template>
          <template #action>
            <AppButton v-if="searchQuery" variant="secondary" @click="searchQuery = ''"
              >Clear search</AppButton
            >
            <AppButton v-else @click="openFilePicker">Upload for this course</AppButton>
          </template>
        </AppEmptyState>
      </section>
      <section v-else class="resource-library" aria-label="PDF library">
        <p class="resource-count">
          {{ visibleResources.length }} {{ visibleResources.length === 1 ? 'PDF' : 'PDFs' }}
        </p>
        <TransitionGroup
          v-if="view === 'grid'"
          name="resource-item"
          tag="div"
          class="resource-grid"
        >
          <ResourceCard
            v-for="resource in visibleResources"
            :key="resource.id"
            :data-resource-id="resource.id"
            :resource="resource"
            :course="courseFor(resource)"
            :selected="selectedIds.includes(resource.id)"
            :selection-mode="selectionMode"
            :query="searchQuery"
            :editing="editingId === resource.id"
            :draft="renameDraft"
            @open="openReader(resource)"
            @star="toggleStar(resource)"
            @rename="startRename(resource)"
            @delete="requestDelete(resource)"
            @select="toggleSelected(resource.id)"
            @update:draft="renameDraft = $event"
            @save-name="saveRename(resource)"
            @cancel-name="cancelRename"
          />
        </TransitionGroup>
        <TransitionGroup v-else name="resource-item" tag="div" class="resource-list">
          <ResourceRow
            v-for="resource in visibleResources"
            :key="resource.id"
            :data-resource-id="resource.id"
            :resource="resource"
            :course="courseFor(resource)"
            :selected="selectedIds.includes(resource.id)"
            :selection-mode="selectionMode"
            :query="searchQuery"
            :editing="editingId === resource.id"
            :draft="renameDraft"
            @open="openReader(resource)"
            @star="toggleStar(resource)"
            @rename="startRename(resource)"
            @delete="requestDelete(resource)"
            @select="toggleSelected(resource.id)"
            @update:draft="renameDraft = $event"
            @save-name="saveRename(resource)"
            @cancel-name="cancelRename"
          />
        </TransitionGroup>
      </section>

      <input
        ref="fileInput"
        class="sr-only"
        type="file"
        accept="application/pdf,.pdf"
        multiple
        aria-label="Choose PDF files"
        @change="handleFileSelection"
      />
      <p v-if="pageError" class="resource-error" role="alert">{{ pageError }}</p>
      <Transition name="resource-toast">
        <div v-if="toastMessage" class="resource-toast" role="status" aria-live="polite">
          <span>{{ toastMessage }}</span>
          <AppButton
            variant="ghost"
            icon-only
            aria-label="Dismiss notification"
            @click="toastMessage = ''"
            ><X :size="17"
          /></AppButton>
        </div>
      </Transition>

      <AppModal
        :open="deleteDialogOpen"
        :title="bulkDeleteIds.length ? `Delete ${bulkDeleteIds.length} PDFs?` : 'Delete this PDF?'"
        :description="deleteDescription"
        @close="deleteDialogOpen = false"
      >
        <template #footer>
          <AppButton variant="secondary" @click="deleteDialogOpen = false"
            >Keep file{{ bulkDeleteIds.length ? 's' : '' }}</AppButton
          >
          <AppButton variant="danger" :loading="isDeleting" @click="confirmDelete"
            >Delete{{ bulkDeleteIds.length ? ' PDFs' : ' PDF' }}</AppButton
          >
        </template>
      </AppModal>
      <ResourceReader
        :resource="readerResource"
        :course="readerResource ? courseFor(readerResource) : undefined"
        :notes="readerNotes"
        :pdf-url="readerUrl"
        :error="readerError"
        :can-previous="readerIndex > 0"
        :can-next="readerIndex >= 0 && readerIndex < visibleResources.length - 1"
        @close="closeReader"
        @previous="moveReader(-1)"
        @next="moveReader(1)"
        @star="readerResource && toggleStar(readerResource)"
        @delete="readerResource && requestDelete(readerResource)"
      />
      <UploadDropOverlay :visible="isDragging" />
    </main>
  </AppShell>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ChevronRight,
  Download,
  FileText,
  FileUp,
  LayoutGrid,
  List,
  SearchX,
  Trash2,
  Upload,
  X,
} from '@lucide/vue'
import AppShell from '@/components/AppShell.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppPageHeader from '@/components/ui/AppPageHeader.vue'
import SearchField from '@/components/ui/SearchField.vue'
import CourseSelect from '@/components/resources/CourseSelect.vue'
import ResourceCard from '@/components/resources/ResourceCard.vue'
import ResourceReader from '@/components/resources/ResourceReader.vue'
import ResourceRow from '@/components/resources/ResourceRow.vue'
import StorageMeter from '@/components/resources/StorageMeter.vue'
import UploadDropOverlay from '@/components/resources/UploadDropOverlay.vue'
import UploadQueue, { type UploadQueueItem } from '@/components/resources/UploadQueue.vue'
import { useResources, type ResourceFilter } from '@/composables/useResources'
import { localData, type Course, type Note, type Resource } from '@/services/localData'

const route = useRoute()
const router = useRouter()
const {
  items: resources,
  query: searchQuery,
  filter,
  sort,
  selectedIds,
  view,
  storageUsage,
  visibleResources,
  refresh,
  canStore,
  saveFile,
} = useResources()
const courses = ref<Course[]>([])
const notes = ref<Note[]>([])
const fileInput = ref<HTMLInputElement | null>(null)
const searchComponent = ref<InstanceType<typeof SearchField> | null>(null)
const isDragging = ref(false)
const dragDepth = ref(0)
const uploadQueue = ref<UploadQueueItem[]>([])
const finishedUploadIds = ref<number[]>([])
const assignCourseId = ref<number | null>(null)
const bulkCourseId = ref<number | null>(null)
const selectionMode = ref(false)
const editingId = ref<number | null>(null)
const renameDraft = ref('')
const pageError = ref('')
const toastMessage = ref('')
const deleteDialogOpen = ref(false)
const isDeleting = ref(false)
const selectedForDelete = ref<number[]>([])
const bulkDeleteIds = ref<number[]>([])
const readerId = ref<number | null>(null)
const readerUrl = ref('')
const readerError = ref('')
let previousFocus: HTMLElement | null = null
let toastTimer: ReturnType<typeof setTimeout> | undefined
let uploadSequence = 0

const filterChips: { label: string; value: ResourceFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Starred', value: 'starred' },
  { label: 'Recent', value: 'recent' },
]
const recentlyOpened = computed(() =>
  [...resources.value]
    .filter((resource) => Number.isFinite(Date.parse(resource.lastOpenedAt ?? '')))
    .sort((a, b) => timestamp(b.lastOpenedAt) - timestamp(a.lastOpenedAt))
    .slice(0, 3),
)
const readerResource = computed(
  () => resources.value.find((resource) => resource.id === readerId.value) ?? null,
)
const readerIndex = computed(() =>
  visibleResources.value.findIndex((resource) => resource.id === readerId.value),
)
const readerNotes = computed(() => {
  const courseId = readerResource.value?.courseId
  if (!courseId) return []
  return notes.value.filter((note) => note.courseId === courseId)
})
const deleteDescription = computed(() => {
  if (bulkDeleteIds.value.length)
    return `${bulkDeleteIds.value.length} selected PDFs will be removed from this browser.`
  const resource = resources.value.find((item) => item.id === selectedForDelete.value[0])
  return `“${resource?.name ?? 'This file'}” will be removed from this browser.`
})

function courseFor(resource: Resource) {
  return courses.value.find((course) => course.id === resource.courseId)
}

function timestamp(value?: string) {
  const parsed = Date.parse(value ?? '')
  return Number.isFinite(parsed) ? parsed : 0
}

function refreshData() {
  try {
    refresh()
    courses.value = localData.courses.list()
    notes.value = localData.notes.list()
    pageError.value = ''
  } catch (error) {
    pageError.value =
      error instanceof Error ? error.message : 'Could not load PDFs from browser storage.'
    console.error('Failed to load PDF library:', error)
  }
}

function selectFilter(value: ResourceFilter) {
  filter.value = value
  const query = { ...route.query }
  if (typeof value === 'number') {
    query.course = String(value)
    delete query.courseId
  } else {
    delete query.course
    delete query.courseId
  }
  void router.replace({ query })
}

function openFilePicker() {
  fileInput.value?.click()
}

function handleFileSelection(event: Event) {
  const input = event.target as HTMLInputElement
  if (input.files?.length) void uploadFiles([...input.files])
  input.value = ''
}

function hasPdfFiles(event: DragEvent) {
  return Boolean(event.dataTransfer?.types.includes('Files'))
}

function handlePageDragEnter(event: DragEvent) {
  event.preventDefault()
  if (!hasPdfFiles(event)) return
  dragDepth.value += 1
  isDragging.value = true
}

function handlePageDragOver(event: DragEvent) {
  if (hasPdfFiles(event)) {
    event.preventDefault()
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'
  }
}

function handlePageDragLeave() {
  dragDepth.value = Math.max(0, dragDepth.value - 1)
  if (dragDepth.value === 0) isDragging.value = false
}

function handlePageDrop(event: DragEvent) {
  event.preventDefault()
  dragDepth.value = 0
  isDragging.value = false
  if (event.dataTransfer?.files.length) void uploadFiles([...event.dataTransfer.files])
}

function readFile(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('The selected PDF could not be read.'))
        return
      }
      resolve(reader.result)
    }
    reader.onerror = () => reject(reader.error ?? new Error('The selected PDF could not be read.'))
    reader.readAsDataURL(file)
  })
}

async function uploadFiles(files: File[]) {
  const validFiles = files.filter(
    (file) =>
      file.name.toLocaleLowerCase().endsWith('.pdf') &&
      (!file.type || file.type === 'application/pdf'),
  )
  const invalidFiles = files.filter((file) => !validFiles.includes(file))
  const currentQueue: UploadQueueItem[] = invalidFiles.map((file) => ({
    id: `upload-${uploadSequence++}`,
    name: file.name,
    state: 'error',
    error: 'Choose a PDF file with a .pdf extension.',
  }))
  const addedIds: number[] = []
  for (const file of validFiles) {
    const item: UploadQueueItem = {
      id: `upload-${uploadSequence++}`,
      name: file.name,
      state: 'reading',
    }
    currentQueue.push(item)
    uploadQueue.value = [...currentQueue]
    try {
      const data = await readFile(file)
      item.state = 'saving'
      uploadQueue.value = [...currentQueue]
      if (!canStore(data, file.name)) {
        throw new Error('Not enough estimated browser storage. Delete large PDFs to make room.')
      }
      const courseId = typeof route.query.course === 'string' ? Number(route.query.course) : null
      const resource = saveFile(
        file.name,
        data,
        courseId !== null && Number.isSafeInteger(courseId) && courseId > 0 ? courseId : null,
        file.size,
      )
      item.state = 'done'
      addedIds.push(resource.id)
    } catch (error) {
      item.state = 'error'
      item.error = isQuotaExceeded(error)
        ? 'Browser storage is full. Delete large PDFs and try again.'
        : error instanceof Error
          ? error.message
          : 'Could not save this PDF.'
      console.error(`Failed to save resource ${file.name}:`, error)
    }
    uploadQueue.value = [...currentQueue]
    refreshData()
  }
  uploadQueue.value = [...currentQueue]
  finishedUploadIds.value = addedIds
  if (addedIds.length)
    showToast(`${addedIds.length} PDF${addedIds.length === 1 ? '' : 's'} uploaded`)
}

function toggleStar(resource: Resource) {
  try {
    localData.resources.update(resource.id, { starred: !resource.starred })
    refreshData()
    showToast(resource.starred ? 'Removed from starred' : 'Added to starred')
  } catch (error) {
    showError(error, 'Could not update this PDF.')
  }
}

function startRename(resource: Resource) {
  editingId.value = resource.id
  renameDraft.value = resource.name.replace(/\.pdf$/i, '')
  void nextTick(() =>
    document
      .getElementById(
        view.value === 'grid' ? 'resource-card-rename' : `resource-row-rename-${resource.id}`,
      )
      ?.focus(),
  )
}

function saveRename(resource: Resource) {
  const baseName = renameDraft.value.trim().replace(/\.pdf$/i, '')
  if (!baseName) {
    showToast('File name cannot be empty')
    return
  }
  try {
    localData.resources.update(resource.id, { name: `${baseName}.pdf` })
    refreshData()
    cancelRename()
    showToast('PDF renamed')
  } catch (error) {
    showError(error, 'Could not rename this PDF.')
  }
}

function cancelRename() {
  editingId.value = null
  renameDraft.value = ''
}

function toggleSelected(id: number) {
  selectionMode.value = true
  selectedIds.value = selectedIds.value.includes(id)
    ? selectedIds.value.filter((selectedId) => selectedId !== id)
    : [...selectedIds.value, id]
}

function requestDelete(resource: Resource) {
  selectedForDelete.value = [resource.id]
  bulkDeleteIds.value = []
  deleteDialogOpen.value = true
}

function requestBulkDelete() {
  selectedForDelete.value = []
  bulkDeleteIds.value = [...selectedIds.value]
  deleteDialogOpen.value = true
}

function confirmDelete() {
  const ids = bulkDeleteIds.value.length ? bulkDeleteIds.value : selectedForDelete.value
  if (!ids.length) return
  isDeleting.value = true
  try {
    ids.forEach((id) => localData.resources.delete(id))
    refreshData()
    deleteDialogOpen.value = false
    bulkDeleteIds.value = []
    selectedForDelete.value = []
    selectedIds.value = []
    if (ids.includes(readerId.value ?? -1)) closeReader()
    showToast(`${ids.length} PDF${ids.length === 1 ? '' : 's'} deleted`)
  } catch (error) {
    showError(error, 'Could not delete the selected PDFs.')
  } finally {
    isDeleting.value = false
  }
}

function downloadSelected() {
  for (const id of selectedIds.value) {
    const resource = resources.value.find((item) => item.id === id)
    if (!resource) continue
    const link = document.createElement('a')
    link.href = resource.url
    link.download = resource.name
    link.click()
  }
}

function assignSelected() {
  assignResources(selectedIds.value, bulkCourseId.value)
  bulkCourseId.value = null
}

function assignFinishedUploads() {
  assignResources(finishedUploadIds.value, assignCourseId.value)
  finishedUploadIds.value = []
  assignCourseId.value = null
}

function assignResources(ids: number[], courseId: number | null) {
  try {
    ids.forEach((id) => localData.resources.update(id, { courseId: courseId ?? undefined }))
    refreshData()
    showToast('Course assignment saved')
  } catch (error) {
    showError(error, 'Could not assign these PDFs to a course.')
  }
}

async function openReader(resource: Resource) {
  if (!readerId.value) {
    previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  }
  readerId.value = resource.id
  readerError.value = ''
  if (readerUrl.value) URL.revokeObjectURL(readerUrl.value)
  readerUrl.value = ''
  try {
    const response = await fetch(resource.data)
    if (!response.ok) throw new Error('The saved PDF data could not be read.')
    const blob = await response.blob()
    if (blob.type !== 'application/pdf' || blob.size === 0) {
      throw new Error('This file is empty or is not a readable PDF.')
    }
    const signature = new Uint8Array(await blob.slice(0, 1024).arrayBuffer())
    const header = new TextDecoder().decode(signature)
    if (!header.includes('%PDF-'))
      throw new Error('This file does not contain a valid PDF document.')
    readerUrl.value = URL.createObjectURL(blob)
    localData.resources.update(resource.id, { lastOpenedAt: new Date().toISOString() })
    refreshData()
    await router.replace({ query: { ...route.query, file: String(resource.id) } })
  } catch (error) {
    readerError.value = error instanceof Error ? error.message : 'This PDF could not be opened.'
    console.error(`Could not open resource ${resource.name}:`, error)
  }
}

function moveReader(delta: number) {
  const next = visibleResources.value[readerIndex.value + delta]
  if (next) void openReader(next)
}

function closeReader() {
  readerId.value = null
  readerError.value = ''
  if (readerUrl.value) URL.revokeObjectURL(readerUrl.value)
  readerUrl.value = ''
  if (route.query.file) {
    const query = { ...route.query }
    delete query.file
    void router.replace({ query })
  }
  void nextTick(() => previousFocus?.focus())
}

function showToast(message: string) {
  clearTimeout(toastTimer)
  toastMessage.value = message
  toastTimer = setTimeout(() => (toastMessage.value = ''), 3500)
}

function showError(error: unknown, fallback: string) {
  pageError.value = error instanceof Error ? error.message : fallback
  console.error(fallback, error)
}

function isQuotaExceeded(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    error.name === 'QuotaExceededError'
  )
}

function isTypingTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  )
}

function handleGlobalKeydown(event: KeyboardEvent) {
  if (
    readerId.value ||
    isTypingTarget(event.target) ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey
  )
    return
  if (event.key.toLocaleLowerCase() === 'u') {
    event.preventDefault()
    openFilePicker()
  } else if (event.key === '/') {
    event.preventDefault()
    searchComponent.value?.$el?.querySelector('input')?.focus()
  } else if (event.key.startsWith('Arrow')) {
    const currentItem = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>(
      '[data-resource-id]',
    )
    const currentId = Number(currentItem?.dataset.resourceId)
    const index = visibleResources.value.findIndex((resource) => resource.id === currentId)
    const nextIndex =
      event.key === 'ArrowDown' || event.key === 'ArrowRight'
        ? Math.min(visibleResources.value.length - 1, index < 0 ? 0 : index + 1)
        : Math.max(0, index < 0 ? 0 : index - 1)
    const next = visibleResources.value[nextIndex]
    const container = document.querySelector<HTMLElement>(`[data-resource-id="${next?.id}"]`)
    container?.querySelector<HTMLElement>('[data-open-file]')?.focus()
    event.preventDefault()
  }
}

function syncRoute() {
  const value = route.query.course ?? route.query.courseId
  const courseId = Number(value)
  filter.value = Number.isSafeInteger(courseId) && courseId > 0 ? courseId : 'all'
  const fileId = Number(route.query.file)
  if (
    Number.isSafeInteger(fileId) &&
    fileId > 0 &&
    resources.value.some((resource) => resource.id === fileId) &&
    readerId.value !== fileId
  ) {
    const resource = resources.value.find((item) => item.id === fileId)
    if (resource) void openReader(resource)
  }
  if (route.query.upload === '1' && !uploadPickerOpened.value) {
    uploadPickerOpened.value = true
    void nextTick(openFilePicker)
  }
}
const uploadPickerOpened = ref(false)

watch(
  () => [
    route.query.course,
    route.query.courseId,
    route.query.file,
    route.query.upload,
    resources.value.length,
  ],
  syncRoute,
)
onMounted(() => {
  refreshData()
  const savedView = localStorage.getItem('hmns:resources:view')
  if (savedView === 'grid' || savedView === 'list') view.value = savedView
  syncRoute()
  window.addEventListener('keydown', handleGlobalKeydown)
  window.addEventListener('dragenter', handlePageDragEnter)
  window.addEventListener('dragover', handlePageDragOver)
  window.addEventListener('dragleave', handlePageDragLeave)
  window.addEventListener('drop', handlePageDrop)
})
onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeydown)
  window.removeEventListener('dragenter', handlePageDragEnter)
  window.removeEventListener('dragover', handlePageDragOver)
  window.removeEventListener('dragleave', handlePageDragLeave)
  window.removeEventListener('drop', handlePageDrop)
  clearTimeout(toastTimer)
  if (readerUrl.value) URL.revokeObjectURL(readerUrl.value)
})
</script>

<style scoped>
.resources-page {
  display: grid;
  width: 100%;
  min-width: 0;
  gap: var(--space-5);
  padding-bottom: var(--space-8);
}
.resource-toolbar {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
}
.resource-search {
  width: min(100%, 30rem);
}
.resource-filters,
.resource-toolbar__controls,
.resource-view-switch,
.bulk-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}
.resource-filters button {
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  color: var(--color-text-secondary);
  cursor: pointer;
}
.resource-filters button[aria-pressed='true'] {
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
.resource-toolbar__controls {
  justify-content: flex-end;
}
.resource-toolbar__controls .ui-field {
  width: auto;
  min-width: 10rem;
}
.resource-view-switch {
  padding: var(--space-1);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
}
.resource-view-switch button {
  display: grid;
  width: 2.25rem;
  height: 2.25rem;
  place-items: center;
  border: 0;
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--color-text-secondary);
  cursor: pointer;
}
.resource-view-switch button[aria-pressed='true'] {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
.continue-strip,
.assign-prompt,
.bulk-actions {
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
}
.continue-strip__heading {
  margin-bottom: var(--space-3);
}
.continue-strip h2,
.continue-strip p {
  margin: 0;
}
.continue-strip h2 {
  font-size: var(--text-h3);
}
.continue-strip p {
  margin-top: var(--space-1);
  color: var(--color-text-muted);
  font-size: var(--text-small);
}
.continue-strip__items {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: var(--space-2);
}
.continue-strip__item {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
}
.continue-strip__icon {
  color: var(--color-accent);
}
.continue-strip__item > span:nth-child(2) {
  display: grid;
  min-width: 0;
  flex: 1;
}
.continue-strip__item strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.continue-strip__item small {
  color: var(--color-text-muted);
}
.assign-prompt {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}
.assign-prompt > div {
  display: grid;
  flex: 1;
  min-width: 12rem;
}
.assign-prompt > div span {
  color: var(--color-text-muted);
  font-size: var(--text-small);
}
.assign-prompt :deep(.ui-form-field) {
  min-width: 13rem;
}
.bulk-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}
.bulk-actions > strong {
  margin-right: auto;
}
.bulk-actions :deep(.ui-form-field) {
  min-width: 12rem;
}
.resource-count {
  margin: 0 0 var(--space-3);
  color: var(--color-text-muted);
  font-size: var(--text-small);
}
.resource-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 12rem), 1fr));
  gap: var(--space-4);
}
.resource-list {
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}
.resource-empty {
  display: grid;
  min-height: 18rem;
  place-items: center;
  padding: var(--space-8);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  text-align: center;
}
.resource-empty--drop {
  align-content: center;
  gap: var(--space-3);
  border: 2px dashed var(--color-border-strong);
}
.resource-empty__icon {
  display: grid;
  width: 4rem;
  height: 4rem;
  place-items: center;
  border-radius: var(--radius-pill);
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
.resource-empty h2,
.resource-empty p {
  margin: 0;
}
.resource-empty h2 {
  color: var(--color-text);
  font-size: var(--text-h2);
}
.resource-empty p {
  max-width: 32rem;
  color: var(--color-text-muted);
}
.resource-item-enter-active,
.resource-item-leave-active,
.resource-item-move {
  transition:
    opacity var(--duration-fast) ease,
    transform var(--duration-fast) ease;
}
.resource-item-enter-from,
.resource-item-leave-to {
  transform: translateY(var(--space-2));
  opacity: 0;
}
.resource-item-leave-active {
  position: absolute;
}
.resource-error {
  margin: 0;
  color: var(--color-danger);
}
.resource-toast {
  position: fixed;
  right: var(--space-6);
  bottom: var(--space-6);
  z-index: 90;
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
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  clip-path: inset(50%);
}
.resources-page :focus-visible {
  outline: 3px solid var(--color-accent);
  outline-offset: 2px;
}
@media (max-width: 63.99rem) {
  .resource-toast {
    right: var(--space-3);
    bottom: calc(4.25rem + env(safe-area-inset-bottom) + var(--space-3));
    left: var(--space-3);
    justify-content: space-between;
  }
}
@media (max-width: 48rem) {
  .resource-toolbar__controls {
    justify-content: flex-start;
  }
  .resource-toolbar__controls .ui-field {
    flex: 1;
  }
  .resource-empty {
    min-height: 14rem;
    padding: var(--space-4);
  }
  .resource-empty h2 {
    font-size: var(--text-h3);
  }
  .resource-toast {
    right: var(--space-3);
    bottom: calc(4.25rem + env(safe-area-inset-bottom) + var(--space-3));
    left: var(--space-3);
    justify-content: space-between;
  }
}
@media (min-width: 80rem) {
  .resource-toolbar {
    grid-template-columns: minmax(15rem, 22rem) minmax(0, 1fr) auto;
    align-items: center;
  }
  .resource-search {
    width: 100%;
  }
  .resource-filters {
    flex-wrap: nowrap;
    overflow-x: auto;
  }
  .resource-toolbar__controls {
    flex-wrap: nowrap;
  }
  .resource-toolbar__controls .ui-field {
    min-width: 8rem;
  }
}
@media (pointer: coarse) and (max-width: 48rem) {
  .upload-drop-overlay {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .resource-item-enter-active,
  .resource-item-leave-active,
  .resource-item-move,
  .resource-toast-enter-active,
  .resource-toast-leave-active {
    transition: none;
  }
  .resource-item-enter-from,
  .resource-item-leave-to,
  .resource-toast-enter-from,
  .resource-toast-leave-to {
    transform: none;
  }
}
</style>
