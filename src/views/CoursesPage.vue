<template>
  <AppShell>
    <div class="courses-page">
      <AppPageHeader
        title="Courses"
        subtitle="Keep your classes and progress organized in one place."
      >
        <template #actions>
          <AppButton @click="openCreateModal">
            <Plus :size="17" aria-hidden="true" />
            Add course
          </AppButton>
        </template>
      </AppPageHeader>

      <p v-if="pageError" class="courses-error" role="alert">
        {{ pageError }}
        <AppButton variant="ghost" @click="fetchCourses">Try again</AppButton>
      </p>

      <div class="courses-toolbar">
        <SearchField
          v-model="searchQuery"
          placeholder="Search courses or instructors"
          label="Search courses"
        />
        <span>{{ filteredCourses.length }} {{ filteredCourses.length === 1 ? 'course' : 'courses' }}</span>
      </div>

      <div v-if="filteredCourses.length" class="course-grid" @click="closeCourseMenu">
        <AppCard v-for="course in filteredCourses" :key="course.id" class="course-card">
          <div class="course-card__header">
            <div class="course-card__icon" aria-hidden="true">
              <BookOpen :size="20" />
            </div>
            <div class="course-card__menu" @click.stop>
              <AppButton
                variant="ghost"
                icon-only
                :aria-label="`Actions for ${course.title}`"
                :aria-expanded="openMenuId === course.id"
                aria-haspopup="menu"
                @click="toggleCourseMenu(course.id)"
              >
                <MoreHorizontal :size="19" aria-hidden="true" />
              </AppButton>
              <div v-if="openMenuId === course.id" class="course-menu" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  @click.stop="editCourse(course)"
                >
                  <Pencil :size="16" aria-hidden="true" />
                  Edit course
                </button>
                <button
                  type="button"
                  role="menuitem"
                  class="course-menu__danger"
                  @click.stop="requestDelete(course)"
                >
                  <Trash2 :size="16" aria-hidden="true" />
                  Delete course
                </button>
              </div>
            </div>
          </div>

          <div class="course-card__content">
            <h2>{{ course.title }}</h2>
            <p>{{ course.instructor }}</p>
            <div class="course-card__badges">
              <StatusBadge tone="neutral">{{ course.category }}</StatusBadge>
              <StatusBadge :tone="courseStatusTone(course.status)">
                {{ course.status[0].toUpperCase() + course.status.slice(1) }}
              </StatusBadge>
            </div>
          </div>

          <div class="course-card__progress">
            <div>
              <span>Progress</span>
              <strong>{{ course.progress }}%</strong>
            </div>
            <ProgressBar :value="course.progress" :label="`${course.title} progress`" />
          </div>
        </AppCard>
      </div>

      <AppCard v-else class="courses-empty">
        <AppEmptyState
          :title="courses.length ? 'No matching courses' : 'No courses yet'"
          :description="
            courses.length
              ? 'Try another search to find the course you need.'
              : 'Add your current classes to keep instructor and progress details handy.'
          "
        >
          <template #icon><BookOpen :size="23" aria-hidden="true" /></template>
          <template #action>
            <AppButton
              v-if="courses.length && searchQuery"
              variant="secondary"
              @click="searchQuery = ''"
            >
              Clear search
            </AppButton>
            <AppButton v-else @click="openCreateModal">
              <Plus :size="17" aria-hidden="true" />
              Add a course
            </AppButton>
          </template>
        </AppEmptyState>
      </AppCard>

      <Transition name="courses-toast">
        <div v-if="toastMessage" class="courses-toast" role="status" aria-live="polite">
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
        :open="isFormOpen"
        :title="isEditing ? 'Edit course' : 'Add course'"
        description="Add the course details you want to keep track of."
        @close="closeCourseForm"
      >
        <form class="course-form" @submit.prevent="saveCourse">
          <p v-if="formError" class="courses-error" role="alert">{{ formError }}</p>
          <AppField for-id="course-title" label="Course name" required>
            <AppInput
              id="course-title"
              v-model="courseForm.title"
              placeholder="e.g. Introduction to Biology"
              maxlength="120"
              required
            />
          </AppField>
          <AppField for-id="course-instructor" label="Instructor" required>
            <AppInput
              id="course-instructor"
              v-model="courseForm.instructor"
              placeholder="e.g. Dr. Taylor"
              maxlength="120"
              required
            />
          </AppField>
          <AppField for-id="course-category" label="Category" required>
            <AppInput
              id="course-category"
              v-model="courseForm.category"
              placeholder="e.g. Science"
              maxlength="80"
              required
            />
          </AppField>
          <AppField for-id="course-status" label="Status" required>
            <select id="course-status" v-model="courseForm.status" class="ui-field" required>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="archived">Archived</option>
            </select>
          </AppField>
          <AppField
            for-id="course-progress"
            label="Progress"
            help="Enter a percentage from 0 to 100."
            required
          >
            <input
              id="course-progress"
              v-model.number="courseForm.progress"
              class="ui-field"
              type="number"
              min="0"
              max="100"
              step="1"
              required
            />
          </AppField>
          <div class="course-form__actions">
            <AppButton variant="secondary" type="button" @click="closeCourseForm">
              Cancel
            </AppButton>
            <AppButton type="submit" :loading="isSaving">
              {{ isEditing ? 'Save changes' : 'Add course' }}
            </AppButton>
          </div>
        </form>
      </AppModal>

      <AppModal
        :open="isDeleteConfirmOpen"
        title="Delete this course?"
        :description="`“${selectedCourse?.title || 'This course'}” will be permanently deleted.`"
        @close="closeDeleteDialog"
      >
        <template #footer>
          <AppButton variant="secondary" @click="closeDeleteDialog">Keep course</AppButton>
          <AppButton variant="danger" :loading="isDeleting" @click="deleteCourse">
            Delete course
          </AppButton>
        </template>
      </AppModal>
    </div>
  </AppShell>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BookOpen, MoreHorizontal, Pencil, Plus, Trash2, X } from '@lucide/vue'
import AppShell from '@/components/AppShell.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import AppField from '@/components/ui/AppField.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppPageHeader from '@/components/ui/AppPageHeader.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import SearchField from '@/components/ui/SearchField.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import { localData, type Course, type CourseStatus } from '@/services/localData'

interface CourseForm {
  title: string
  instructor: string
  progress: number
  category: string
  status: CourseStatus
}

const route = useRoute()
const router = useRouter()
const courses = ref<Course[]>([])
const searchQuery = ref('')
const courseForm = ref<CourseForm>(emptyCourseForm())
const isFormOpen = ref(false)
const isEditing = ref(false)
const isSaving = ref(false)
const isDeleting = ref(false)
const isDeleteConfirmOpen = ref(false)
const editingCourseId = ref<number | null>(null)
const selectedCourse = ref<Course | null>(null)
const openMenuId = ref<number | null>(null)
const formError = ref('')
const pageError = ref('')
const toastMessage = ref('')
let toastTimer: ReturnType<typeof setTimeout> | undefined

const filteredCourses = computed(() => {
  const query = searchQuery.value.trim().toLocaleLowerCase()
  if (!query) return courses.value
  return courses.value.filter((course) =>
    `${course.title} ${course.instructor}`.toLocaleLowerCase().includes(query),
  )
})

function emptyCourseForm(): CourseForm {
  return {
    title: '',
    instructor: '',
    progress: 0,
    category: 'Uncategorized',
    status: 'active',
  }
}

function fetchCourses() {
  try {
    courses.value = localData.courses.list()
    pageError.value = ''
  } catch (error) {
    pageError.value =
      error instanceof Error ? error.message : 'Could not load courses from browser storage.'
    console.error('Failed to load courses:', error)
  }
}

function openCreateModal() {
  closeCourseMenu()
  courseForm.value = emptyCourseForm()
  isEditing.value = false
  editingCourseId.value = null
  formError.value = ''
  isFormOpen.value = true
}

function closeCourseForm() {
  isFormOpen.value = false
  courseForm.value = emptyCourseForm()
  isEditing.value = false
  editingCourseId.value = null
  formError.value = ''
}

function editCourse(course: Course) {
  openMenuId.value = null
  courseForm.value = {
    title: course.title,
    instructor: course.instructor,
    progress: course.progress,
    category: course.category,
    status: course.status,
  }
  isEditing.value = true
  editingCourseId.value = course.id
  formError.value = ''
  isFormOpen.value = true
}

function toggleCourseMenu(id: number) {
  openMenuId.value = openMenuId.value === id ? null : id
}

function closeCourseMenu() {
  openMenuId.value = null
}

function saveCourse() {
  const title = courseForm.value.title.trim()
  const instructor = courseForm.value.instructor.trim()
  const category = courseForm.value.category.trim()
  const status = courseForm.value.status
  const progress = Number(courseForm.value.progress)
  if (!title || !instructor || !category) {
    formError.value = 'Enter a course name, instructor, and category.'
    return
  }
  if (status !== 'active' && status !== 'completed' && status !== 'archived') {
    formError.value = 'Choose a valid course status.'
    return
  }
  if (!Number.isFinite(progress) || progress < 0 || progress > 100) {
    formError.value = 'Progress must be a number from 0 to 100.'
    return
  }

  isSaving.value = true
  formError.value = ''
  try {
    if (isEditing.value && editingCourseId.value !== null) {
      const updated = localData.courses.update(editingCourseId.value, {
        title,
        instructor,
        progress,
        category,
        status,
      })
      if (!updated) throw new Error('This course is no longer available.')
      showToast('Course updated')
    } else {
      localData.courses.add({
        title,
        instructor,
        progress,
        category,
        status,
      })
      showToast('Course added')
    }
    courses.value = localData.courses.list()
    closeCourseForm()
  } catch (error) {
    formError.value = error instanceof Error ? error.message : 'Could not save this course.'
    console.error('Failed to save course:', error)
  } finally {
    isSaving.value = false
  }
}

function courseStatusTone(status: CourseStatus): 'accent' | 'success' | 'neutral' {
  if (status === 'completed') return 'success'
  if (status === 'archived') return 'neutral'
  return 'accent'
}

function requestDelete(course: Course) {
  openMenuId.value = null
  selectedCourse.value = course
  isDeleteConfirmOpen.value = true
}

function closeDeleteDialog() {
  if (isDeleting.value) return
  isDeleteConfirmOpen.value = false
  selectedCourse.value = null
}

function deleteCourse() {
  if (!selectedCourse.value) return
  isDeleting.value = true
  try {
    localData.courses.delete(selectedCourse.value.id)
    courses.value = localData.courses.list()
    isDeleteConfirmOpen.value = false
    selectedCourse.value = null
    showToast('Course deleted')
  } catch (error) {
    pageError.value = error instanceof Error ? error.message : 'Could not delete this course.'
    console.error('Failed to delete course:', error)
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
    openCreateModal()
    const query = { ...route.query }
    delete query.create
    router.replace({ path: route.path, query })
  },
  { immediate: true },
)

onMounted(fetchCourses)
onUnmounted(clearToast)
</script>

<style scoped>
.courses-page {
  display: grid;
  gap: var(--space-6);
  width: 100%;
  min-width: 0;
  padding-bottom: var(--space-8);
}

.courses-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.courses-toolbar > :first-child {
  width: min(100%, 28rem);
}

.courses-toolbar > span {
  color: var(--color-text-muted);
  font-size: var(--text-small);
  white-space: nowrap;
}

.course-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr));
  align-items: start;
  gap: var(--space-4);
}

.course-card {
  display: grid;
  gap: var(--space-4);
  min-width: 0;
  transition:
    border-color var(--duration-fast) ease,
    box-shadow var(--duration-fast) ease,
    transform var(--duration-fast) ease;
  padding: var(--space-4);
}

.course-card:hover {
  transform: translateY(-1px);
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-popover);
}

.course-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.course-card__icon {
  display: grid;
  width: var(--space-12);
  height: var(--space-12);
  place-items: center;
  border-radius: var(--radius-card);
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.course-card__menu {
  position: relative;
}

.course-menu {
  position: absolute;
  top: calc(100% + var(--space-1));
  right: 0;
  z-index: 3;
  display: grid;
  min-width: 10rem;
  padding: var(--space-1);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  box-shadow: var(--shadow-popover);
}

.course-menu button {
  display: flex;
  min-height: 2.75rem;
  align-items: center;
  gap: var(--space-2);
  padding: 0 var(--space-3);
  border: 0;
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--color-text-secondary);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.course-menu button:hover,
.course-menu button:focus-visible {
  background: var(--color-surface-hover);
}

.course-menu .course-menu__danger {
  color: var(--color-danger);
}

.course-card__content {
  min-width: 0;
}

.course-card__content h2 {
  overflow-wrap: anywhere;
  margin: 0;
  color: var(--color-text);
  font-size: var(--text-h2);
}

.course-card__content p {
  margin: var(--space-1) 0 0;
  color: var(--color-text-muted);
  font-size: var(--text-small);
}

.course-card__badges {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: var(--space-3);
}

.course-card__progress {
  display: grid;
  gap: var(--space-2);
  padding-top: var(--space-2);
  border-top: 1px solid var(--color-border);
}

.course-card__progress > div:first-child {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
  color: var(--color-text-muted);
  font-size: var(--text-small);
}

.course-card__progress strong {
  color: var(--color-text);
  font-weight: 600;
}

.courses-empty {
  display: grid;
  min-height: 15rem;
  place-items: center;
}

.courses-error {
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

.course-form {
  display: grid;
  gap: var(--space-4);
}

.course-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  margin-top: var(--space-2);
}

.courses-toast {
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

.courses-toast-enter-active,
.courses-toast-leave-active {
  transition:
    opacity var(--duration-fast) ease,
    transform var(--duration-fast) ease;
}

.courses-toast-enter-from,
.courses-toast-leave-to {
  transform: translateY(var(--space-2));
  opacity: 0;
}

@media (max-width: 40rem) {
  .courses-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .courses-toolbar > :first-child {
    width: 100%;
  }

  .courses-toolbar > span {
    align-self: flex-end;
  }

  .course-form__actions {
    width: 100%;
  }

  .course-form__actions > * {
    flex: 1;
  }

  .courses-error {
    align-items: flex-start;
    flex-direction: column;
  }

  .courses-toast {
    right: var(--space-3);
    bottom: calc(var(--space-12) + var(--space-4));
    left: var(--space-3);
    justify-content: space-between;
  }
}
</style>
