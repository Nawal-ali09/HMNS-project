<template>
  <AppShell>
    <main class="course-hub-page" :class="{ 'is-workspace-open': showWorkspaceOnMobile }">
      <header class="course-hub-heading">
        <div>
          <p class="course-hub-eyebrow">Your semester, organized</p>
          <h1>Course hub</h1>
        </div>
        <AppButton class="course-hub-heading__add" @click="openCreateModal">
          <Plus :size="17" aria-hidden="true" />
          Add course
        </AppButton>
      </header>

      <p v-if="pageError" class="courses-error" role="alert">
        {{ pageError }}
        <AppButton variant="ghost" @click="loadData">Try again</AppButton>
      </p>

      <div class="course-hub-layout" :class="{ 'is-workspace-open': showWorkspaceOnMobile }">
        <CourseList
          ref="courseList"
          v-model:search-query="searchQuery"
          v-model:status-filter="statusFilter"
          :courses="filteredCourses"
          :selected-id="selectedCourse?.id ?? null"
          :total-courses="courses.length"
          @add="openCreateModal"
          @select="selectCourse"
        />
        <section v-if="!courses.length" class="course-hub-empty">
          <AppEmptyState
            title="No courses yet"
            description="Create your first course space to bring assignments, notes, PDFs, and meetings together."
          >
            <template #icon><BookOpen :size="24" aria-hidden="true" /></template>
            <template #action>
              <AppButton @click="openCreateModal">
                <Plus :size="17" aria-hidden="true" />
                Add a course
              </AppButton>
            </template>
          </AppEmptyState>
        </section>
        <CourseWorkspace
          v-else-if="selectedCourse"
          class="course-hub-workspace"
          :course="selectedCourse"
          :assignments="selectedAssignments"
          :notes="selectedNotes"
          :resources="selectedResources"
          :events="selectedEvents"
          @back="backToList"
          @edit="openEditModal(selectedCourse)"
          @delete="requestDelete(selectedCourse)"
          @status="setStatus(selectedCourse, $event)"
          @changed="handleLinkedChange"
          @update:meetings="saveMeetings(selectedCourse, $event)"
        />
        <section v-else class="course-hub-empty course-hub-empty--filtered">
          <AppEmptyState
            title="No matching courses"
            description="Clear your search or status filter to select a course."
          >
            <template #action>
              <AppButton variant="secondary" @click="clearFilters">Clear filters</AppButton>
            </template>
          </AppEmptyState>
        </section>
      </div>

      <Transition name="course-hub-toast">
        <div v-if="toastMessage" class="course-hub-toast" role="status" aria-live="polite">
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

      <CourseFormModal
        :open="isFormOpen"
        :course="editingCourse"
        :saving="isSaving"
        :error="formError"
        @close="closeCourseForm"
        @save="saveCourse"
      />

      <AppModal
        :open="isDeleteConfirmOpen"
        title="Delete this course?"
        :description="`“${courseToDelete?.title || 'This course'}” will be permanently deleted.`"
        @close="closeDeleteDialog"
      >
        <template #footer>
          <AppButton variant="secondary" @click="closeDeleteDialog">Keep course</AppButton>
          <AppButton variant="danger" :loading="isDeleting" @click="deleteCourse">
            Delete course
          </AppButton>
        </template>
      </AppModal>
    </main>
  </AppShell>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BookOpen, Plus, X } from '@lucide/vue'
import AppShell from '@/components/AppShell.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import AppModal from '@/components/ui/AppModal.vue'
import CourseFormModal from '@/components/courses/CourseFormModal.vue'
import CourseList from '@/components/courses/CourseList.vue'
import CourseWorkspace from '@/components/courses/CourseWorkspace.vue'
import { useCourseHub } from '@/composables/useCourseHub'
import {
  localData,
  type Assignment,
  type CalendarEvent,
  type Course,
  type CourseMeeting,
  type CourseStatus,
  type Note,
  type Resource,
} from '@/services/localData'

interface CourseFormValues {
  title: string
  instructor: string
  category: string
  status: CourseStatus
  emoji: string
  color: NonNullable<Course['color']>
}

const route = useRoute()
const router = useRouter()
const courses = ref<Course[]>([])
const assignments = ref<Assignment[]>([])
const notes = ref<Note[]>([])
const resources = ref<Resource[]>([])
const events = ref<CalendarEvent[]>([])
const hub = useCourseHub(courses, route, router)
const searchQuery = hub.searchQuery
const statusFilter = hub.statusFilter
const filteredCourses = hub.filteredCourses
const selectedCourse = hub.selectedCourse
const courseList = ref<InstanceType<typeof CourseList> | null>(null)
const isFormOpen = ref(false)
const editingCourse = ref<Course | null>(null)
const isSaving = ref(false)
const formError = ref('')
const isDeleteConfirmOpen = ref(false)
const isDeleting = ref(false)
const courseToDelete = ref<Course | null>(null)
const pageError = ref('')
const toastMessage = ref('')
const showWorkspaceOnMobile = computed(() => Boolean(route.query.course))
let toastTimer: ReturnType<typeof setTimeout> | undefined

const selectedAssignments = computed(() => {
  const selected = selectedCourse.value
  if (!selected) return []
  const title = normalize(selected.title)
  return assignments.value.filter((assignment) => {
    const linkedCourse = normalize(assignment.course)
    return linkedCourse === title || linkedCourse === String(selected.id)
  })
})
const selectedNotes = computed(() =>
  notes.value.filter((note) => note.courseId === selectedCourse.value?.id),
)
const selectedResources = computed(() =>
  resources.value.filter((resource) => resource.courseId === selectedCourse.value?.id),
)
const selectedEvents = computed(() => {
  const selected = selectedCourse.value
  if (!selected) return []
  const title = normalize(selected.title)
  return events.value.filter((event) => {
    const linkedCourse = normalize(event.course ?? '')
    return linkedCourse === title || linkedCourse === String(selected.id)
  })
})

function normalize(value: string) {
  return value.trim().toLocaleLowerCase()
}

function loadData() {
  pageError.value = ''
  try {
    courses.value = localData.courses.list()
    loadLinkedData()
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Could not load course data.'
    console.error('Failed to load courses:', error)
  }
}

function loadLinkedData() {
  const errors: string[] = []
  try {
    assignments.value = localData.assignments.list()
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Assignments could not be loaded.')
    console.error('Failed to load assignments:', error)
  }
  try {
    notes.value = localData.notes.list()
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Notes could not be loaded.')
    console.error('Failed to load notes:', error)
  }
  try {
    resources.value = localData.resources.list()
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Resources could not be loaded.')
    console.error('Failed to load resources:', error)
  }
  try {
    events.value = localData.events.list()
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Events could not be loaded.')
    console.error('Failed to load events:', error)
  }
  if (errors.length) pageError.value = errors.join(' ')
}

function handleLinkedChange() {
  loadLinkedData()
  showToast('Course item updated')
}

function selectCourse(course: Course) {
  void hub.selectCourse(course)
}

function backToList() {
  hub.clearSelection()
}

function openCreateModal() {
  editingCourse.value = null
  formError.value = ''
  isFormOpen.value = true
}

function openEditModal(course: Course) {
  editingCourse.value = course
  formError.value = ''
  isFormOpen.value = true
}

function closeCourseForm() {
  if (isSaving.value) return
  isFormOpen.value = false
  editingCourse.value = null
  formError.value = ''
}

function saveCourse(values: CourseFormValues) {
  const title = values.title.trim()
  const instructor = values.instructor.trim()
  const category = values.category.trim()
  if (!title || !instructor || !category) {
    formError.value = 'Enter a course name, instructor, and category.'
    return
  }
  if (!['active', 'completed', 'archived'].includes(values.status)) {
    formError.value = 'Choose a valid course status.'
    return
  }
  isSaving.value = true
  formError.value = ''
  try {
    const courseData = {
      title,
      instructor,
      category,
      status: values.status,
      emoji: values.emoji,
      color: values.color,
    }
    let saved: Course | undefined
    if (editingCourse.value) {
      saved = localData.courses.update(editingCourse.value.id, courseData)
      if (!saved) throw new Error('This course is no longer available.')
    } else {
      saved = localData.courses.add(courseData)
    }
    courses.value = localData.courses.list()
    void router.replace({
      path: route.path,
      query: { ...route.query, course: String(saved.id) },
    })
    showToast(editingCourse.value ? 'Course updated' : 'Course added')
    closeCourseForm()
  } catch (error) {
    formError.value = error instanceof Error ? error.message : 'Could not save this course.'
    console.error('Failed to save course:', error)
  } finally {
    isSaving.value = false
  }
}

function setStatus(course: Course, status: CourseStatus) {
  try {
    const updated = localData.courses.update(course.id, { status })
    if (!updated) throw new Error('This course is no longer available.')
    courses.value = localData.courses.list()
    showToast(
      `Course ${status === 'completed' ? 'completed' : status === 'archived' ? 'archived' : 'reopened'}`,
    )
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Could not update course status.'
    console.error('Failed to update course status:', error)
  }
}

function saveMeetings(course: Course, meetings: CourseMeeting[]) {
  try {
    const updated = localData.courses.update(course.id, { meetings })
    if (!updated) throw new Error('This course is no longer available.')
    courses.value = localData.courses.list()
    showToast('Meeting saved')
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Could not save course meetings.'
    console.error('Failed to save course meetings:', error)
  }
}

function requestDelete(course: Course) {
  courseToDelete.value = course
  isDeleteConfirmOpen.value = true
}

function closeDeleteDialog() {
  if (isDeleting.value) return
  isDeleteConfirmOpen.value = false
  courseToDelete.value = null
}

function deleteCourse() {
  if (!courseToDelete.value) return
  isDeleting.value = true
  try {
    localData.courses.delete(courseToDelete.value.id)
    courses.value = localData.courses.list()
    closeDeleteDialog()
    hub.clearSelection()
    showToast('Course deleted')
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Could not delete this course.'
    console.error('Failed to delete course:', error)
  } finally {
    isDeleting.value = false
  }
}

function clearFilters() {
  searchQuery.value = ''
  statusFilter.value = 'all'
}

function handleKeydown(event: KeyboardEvent) {
  const target = event.target
  const typing =
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  if (typing || isFormOpen.value || isDeleteConfirmOpen.value) return
  if (event.key === '/') {
    event.preventDefault()
    courseList.value?.focusSearch()
  } else if (event.key.toLocaleLowerCase() === 'n') {
    event.preventDefault()
    openCreateModal()
  } else if (event.key === 'ArrowDown') {
    event.preventDefault()
    hub.moveSelection(1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    hub.moveSelection(-1)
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
    if (shouldCreate !== '1' && shouldCreate !== '') return
    openCreateModal()
    const query = { ...route.query }
    delete query.create
    void router.replace({ path: route.path, query })
  },
  { immediate: true },
)

watch([courses, () => route.query.course], ([items, id]) => {
  if (!items.length || id === undefined) return
  const routeId = Number(id)
  const valid = Number.isSafeInteger(routeId) && items.some((course) => course.id === routeId)
  if (valid) return
  const fallback = items.find((course) => course.status === 'active') ?? items[0]
  void router.replace({
    path: route.path,
    query: { ...route.query, course: String(fallback.id) },
  })
})

onMounted(() => {
  loadData()
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  clearToast()
  document.removeEventListener('keydown', handleKeydown)
})
</script>
