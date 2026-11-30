<template>
  <AppShell>
    <main class="assignments-page" aria-label="Assignments">
      <AppPageHeader
        title="Assignments"
        subtitle="A clear view of what’s due, in progress, and complete."
      >
        <template #actions>
          <div class="assignments-page__header-actions">
            <div class="assignment-view-switch" role="group" aria-label="Assignment view">
              <button type="button" :aria-pressed="view === 'list'" @click="view = 'list'">
                <List :size="16" aria-hidden="true" /> List
              </button>
              <button type="button" :aria-pressed="view === 'board'" @click="view = 'board'">
                <Columns3 :size="16" aria-hidden="true" /> Board
              </button>
            </div>
            <AppButton @click="openCreate">
              <Plus :size="17" aria-hidden="true" /> Add assignment
            </AppButton>
          </div>
        </template>
      </AppPageHeader>

      <AssignmentToolbar
        :search="search"
        :status-filter="statusFilter"
        :course-filter="courseFilter"
        :priority-filter="priorityFilter"
        :sort="sort"
        :courses="courses"
        @update:search="search = $event"
        @update:status-filter="setStatusFilter"
        @update:course-filter="setCourseFilter"
        @update:priority-filter="priorityFilter = $event"
        @update:sort="sort = $event"
      />

      <section v-if="assignments.length && summary.pending === 0" class="assignment-caught-up">
        <CheckCircle2 :size="19" aria-hidden="true" />
        <strong>You’re all caught up</strong>
        <RouterLink :to="{ path: '/schedule', query: { view: 'week' } }">Open schedule</RouterLink>
      </section>

      <p v-if="error" class="assignment-error" role="alert">{{ error }}</p>
      <p v-if="pageError" class="assignment-error" role="alert">{{ pageError }}</p>

      <Transition name="assignment-view" mode="out-in">
        <AssignmentList
          v-if="view === 'list' && visibleAssignments.length"
          key="list"
          :groups="groupedAssignments"
          :courses="courses"
          :query="search"
          @open="openDetails"
          @toggle="toggleSubmitted"
          @edit="openEdit"
          @delete="askDelete"
        />
        <AssignmentBoard
          v-else-if="view === 'board' && visibleAssignments.length"
          key="board"
          :assignments="visibleAssignments"
          :courses="courses"
          :query="search"
          @open="openDetails"
          @move="moveBoardAssignment"
          @key-move="moveByKeyboard"
        />
      </Transition>

      <AppCard v-if="assignments.length === 0" class="assignment-empty">
        <AppEmptyState
          title="Start with your next assignment"
          description="Use Add assignment above to create your first assignment."
        >
          <template #icon><ClipboardList :size="24" aria-hidden="true" /></template>
          <template #action>
            <AppButton @click="openCreate">
              <Plus :size="17" aria-hidden="true" /> Add assignment
            </AppButton>
          </template>
        </AppEmptyState>
      </AppCard>
      <AppCard v-else-if="visibleAssignments.length === 0" class="assignment-empty">
        <AppEmptyState
          title="No matching assignments"
          description="Try a different search or clear the selected filters."
        >
          <template #action>
            <AppButton variant="secondary" @click="clearFilters">Clear filters</AppButton>
          </template>
        </AppEmptyState>
      </AppCard>

      <AssignmentFormModal
        :open="formOpen"
        :editing="Boolean(formAssignment)"
        :assignment="formAssignment"
        :courses="courses"
        :initial-course="initialCourse"
        @close="closeForm"
        @save="saveForm"
      />

      <AssignmentDrawer
        :assignment="selectedAssignment"
        :courses="courses"
        :saved-status="savedStatus"
        :error="error"
        @close="closeDrawer"
        @update:assignment="saveDraft"
        @status="setAssignmentStatus"
        @delete="selectedAssignment && askDelete(selectedAssignment)"
      />

      <AppModal
        :open="Boolean(pendingDelete)"
        title="Delete assignment?"
        :description="`Delete “${pendingDelete?.title ?? ''}”? This cannot be undone.`"
        @close="pendingDelete = null"
      >
        <template #footer>
          <AppButton variant="secondary" @click="pendingDelete = null">Cancel</AppButton>
          <AppButton variant="danger" @click="confirmDelete">Delete assignment</AppButton>
        </template>
      </AppModal>

      <AppModal
        :open="Boolean(gradeCandidate)"
        title="Move to Graded"
        @close="gradeCandidate = null"
      >
        <form class="assignment-grade-form" @submit.prevent="confirmGrade">
          <p>Enter a grade if you have one. You can leave this blank.</p>
          <AppField for-id="assignment-grade" label="Grade">
            <AppInput id="assignment-grade" v-model="gradeDraft" placeholder="e.g. A or 18/20" />
          </AppField>
          <footer>
            <AppButton variant="secondary" type="button" @click="gradeCandidate = null">
              Cancel
            </AppButton>
            <AppButton type="submit">Move to Graded</AppButton>
          </footer>
        </form>
      </AppModal>

      <Transition name="assignment-toast">
        <div v-if="toastMessage" class="assignment-toast" role="status" aria-live="polite">
          <Check v-if="toastMessage.includes('caught up')" :size="17" aria-hidden="true" />
          {{ toastMessage }}
        </div>
      </Transition>
      <p class="sr-only" aria-live="polite">{{ announcement }}</p>
    </main>
  </AppShell>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { Check, CheckCircle2, ClipboardList, Columns3, List, Plus } from '@lucide/vue'
import AppShell from '@/components/AppShell.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import AppField from '@/components/ui/AppField.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppPageHeader from '@/components/ui/AppPageHeader.vue'
import AssignmentBoard from '@/components/assignments/AssignmentBoard.vue'
import AssignmentDrawer from '@/components/assignments/AssignmentDrawer.vue'
import AssignmentFormModal from '@/components/assignments/AssignmentFormModal.vue'
import AssignmentList from '@/components/assignments/AssignmentList.vue'
import AssignmentToolbar from '@/components/assignments/AssignmentToolbar.vue'
import {
  normalizeAssignmentStatus,
  useAssignments,
  type AssignmentStatus,
  type AssignmentView,
} from '@/composables/useAssignments'
import type { Assignment } from '@/services/localData'

const route = useRoute()
const router = useRouter()
const {
  assignments,
  courses,
  search,
  statusFilter,
  courseFilter,
  priorityFilter,
  sort,
  view,
  savedStatus,
  error,
  visibleAssignments,
  groupedAssignments,
  summary,
  refresh,
  scheduleSave,
  flushSave,
  update,
  add,
  remove,
  setStatus,
} = useAssignments()
const formOpen = ref(false)
const formAssignment = ref<Assignment | null>(null)
const selectedId = ref<number | null>(null)
const pendingDelete = ref<Assignment | null>(null)
const gradeCandidate = ref<{
  assignment: Assignment
  status: AssignmentStatus
  beforeId?: number
} | null>(null)
const gradeDraft = ref('')
const toastMessage = ref('')
const announcement = ref('')
const pageError = ref('')
let toastTimer: ReturnType<typeof setTimeout> | undefined
let initialized = false

const selectedAssignment = computed(
  () => assignments.value.find((assignment) => assignment.id === selectedId.value) ?? null,
)
const initialCourse = computed(() => {
  const raw = route.query.course
  const id = typeof raw === 'string' ? Number(raw) : Number.NaN
  return courses.value.find((course) => course.id === id)?.title ?? ''
})

function notify(message: string) {
  pageError.value = ''
  toastMessage.value = message
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toastMessage.value = ''), 2600)
}

function queryValue(value: unknown) {
  return typeof value === 'string' ? value : ''
}

function applyRouteQuery() {
  if (!initialized) return
  const status = queryValue(route.query.status)
  statusFilter.value =
    status === 'pending' || status === 'submitted' || status === 'graded' ? status : 'all'
  const viewValue = queryValue(route.query.view)
  if (viewValue === 'board' || viewValue === 'list') view.value = viewValue
  const courseId = Number(queryValue(route.query.course))
  const course = courses.value.find((item) => item.id === courseId)
  courseFilter.value = course ? course.title : 'all'
}

function syncUrl() {
  if (!initialized) return
  const query = { ...route.query }
  if (statusFilter.value === 'all') delete query.status
  else query.status = statusFilter.value
  if (courseFilter.value === 'all') delete query.course
  else {
    const course = courses.value.find((item) => item.title === courseFilter.value)
    if (course) query.course = String(course.id)
    else delete query.course
  }
  query.view = view.value
  if (JSON.stringify(query) !== JSON.stringify(route.query))
    void router.replace({ path: route.path, query })
}

function setStatusFilter(value: AssignmentStatus | 'all') {
  statusFilter.value = value
}
function setCourseFilter(value: string) {
  courseFilter.value = value
}
function clearFilters() {
  search.value = ''
  statusFilter.value = 'all'
  courseFilter.value = 'all'
  priorityFilter.value = 'all'
}

function openCreate() {
  formAssignment.value = null
  formOpen.value = true
}

function openEdit(assignment: Assignment) {
  formAssignment.value = assignment
  formOpen.value = true
}

function closeForm() {
  formOpen.value = false
  formAssignment.value = null
  if (route.query.create) {
    const query = { ...route.query }
    delete query.create
    void router.replace({ path: route.path, query })
  }
}

function saveForm(payload: Omit<Assignment, 'id'>) {
  try {
    if (formAssignment.value) {
      const current = assignments.value.find((item) => item.id === formAssignment.value?.id)
      if (!current) throw new Error('This assignment is no longer available.')
      update(current, payload)
      notify('Assignment updated.')
    } else {
      add({
        ...payload,
        status: payload.status || 'Pending',
        priority: payload.priority ?? 'medium',
        checklist: payload.checklist ?? [],
      })
      notify('Assignment added.')
    }
    closeForm()
  } catch (cause) {
    pageError.value = cause instanceof Error ? cause.message : 'Could not save this assignment.'
  }
}

function openDetails(assignment: Assignment) {
  selectedId.value = assignment.id
  const query = { ...route.query, assignment: String(assignment.id) }
  void router.replace({ path: route.path, query })
}

function closeDrawer() {
  try {
    if (selectedId.value !== null) flushSave(selectedId.value)
  } catch (cause) {
    pageError.value = cause instanceof Error ? cause.message : 'Could not save your latest changes.'
    return
  }
  selectedId.value = null
  if (route.query.assignment) {
    const query = { ...route.query }
    delete query.assignment
    void router.replace({ path: route.path, query })
  }
}

function saveDraft(assignment: Assignment) {
  scheduleSave(assignment)
}

function maybeCelebrate(assignment: Assignment) {
  if (normalizeAssignmentStatus(assignment.status) !== 'pending') return false
  const day = assignment.dueDate.split('T')[0]
  if (!day) return false
  return (
    assignments.value.filter(
      (item) =>
        normalizeAssignmentStatus(item.status) === 'pending' && item.dueDate.split('T')[0] === day,
    ).length === 1
  )
}

function toggleSubmitted(assignment: Assignment) {
  const celebrate = maybeCelebrate(assignment)
  try {
    const next =
      normalizeAssignmentStatus(assignment.status) === 'pending' ? 'submitted' : 'pending'
    setStatus(assignment, next)
    if (next === 'submitted' && celebrate) notify('All caught up for this day ✓')
    else notify(next === 'submitted' ? 'Marked as submitted.' : 'Moved back to pending.')
  } catch (cause) {
    pageError.value = cause instanceof Error ? cause.message : 'Could not update this assignment.'
  }
}

function setAssignmentStatus(status: AssignmentStatus) {
  if (!selectedAssignment.value) return
  try {
    if (status === 'graded') {
      setStatus(selectedAssignment.value, status, selectedAssignment.value.grade)
    } else {
      setStatus(selectedAssignment.value, status)
    }
  } catch (cause) {
    pageError.value = cause instanceof Error ? cause.message : 'Could not update this assignment.'
  }
}

function askDelete(assignment: Assignment) {
  pendingDelete.value = assignment
}

function confirmDelete() {
  const target = pendingDelete.value
  if (!target) return
  try {
    remove(target)
    if (selectedId.value === target.id) closeDrawer()
    pendingDelete.value = null
    notify('Assignment deleted.')
  } catch (cause) {
    pageError.value = cause instanceof Error ? cause.message : 'Could not delete this assignment.'
    pendingDelete.value = null
  }
}

function applyBoardPosition(
  assignment: Assignment,
  status: AssignmentStatus,
  beforeId?: number,
  grade?: string,
) {
  const target = assignments.value
    .filter(
      (item) => normalizeAssignmentStatus(item.status) === status && item.id !== assignment.id,
    )
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  const position = beforeId ? target.findIndex((item) => item.id === beforeId) : -1
  const insertionIndex = position < 0 ? target.length : position
  const moved = { ...assignment }
  target.splice(insertionIndex, 0, moved)
  try {
    for (const [index, item] of target.entries()) {
      const current = assignments.value.find((entry) => entry.id === item.id)
      if (!current) continue
      const patch: Partial<Assignment> = { order: index * 100 }
      if (current.id === assignment.id) {
        patch.status =
          status === 'graded' ? 'Graded' : status === 'submitted' ? 'Submitted' : 'Pending'
        if (status === 'graded') patch.grade = grade?.trim() || undefined
      }
      update(current, patch)
    }
    announcement.value = `${assignment.title} moved to ${status}, position ${insertionIndex + 1}.`
    notify(`Moved to ${status}.`)
  } catch (cause) {
    pageError.value = cause instanceof Error ? cause.message : 'Could not move this assignment.'
  }
}

function moveBoardAssignment(payload: {
  assignment: Assignment
  status: AssignmentStatus
  beforeId?: number
}) {
  if (
    payload.status === 'graded' &&
    normalizeAssignmentStatus(payload.assignment.status) !== 'graded'
  ) {
    gradeDraft.value = payload.assignment.grade ?? ''
    gradeCandidate.value = payload
    return
  }
  applyBoardPosition(payload.assignment, payload.status, payload.beforeId)
}

function confirmGrade() {
  const candidate = gradeCandidate.value
  if (!candidate) return
  gradeCandidate.value = null
  applyBoardPosition(candidate.assignment, 'graded', candidate.beforeId, gradeDraft.value)
  gradeDraft.value = ''
}

function moveByKeyboard(
  assignment: Assignment,
  key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown',
) {
  const status = normalizeAssignmentStatus(assignment.status)
  const statuses: AssignmentStatus[] = ['pending', 'submitted', 'graded']
  if (key === 'ArrowLeft' || key === 'ArrowRight') {
    const nextIndex = Math.max(
      0,
      Math.min(statuses.length - 1, statuses.indexOf(status) + (key === 'ArrowLeft' ? -1 : 1)),
    )
    const nextStatus = statuses[nextIndex]
    if (nextStatus !== status) {
      if (nextStatus === 'graded') {
        gradeDraft.value = assignment.grade ?? ''
        gradeCandidate.value = { assignment, status: nextStatus }
      } else {
        applyBoardPosition(assignment, nextStatus)
      }
    }
    return
  }
  const siblings = assignments.value
    .filter((item) => normalizeAssignmentStatus(item.status) === status)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  const currentIndex = siblings.findIndex((item) => item.id === assignment.id)
  const targetIndex = currentIndex + (key === 'ArrowUp' ? -1 : 1)
  if (targetIndex < 0 || targetIndex >= siblings.length) return
  const target = siblings[targetIndex]
  applyBoardPosition(
    assignment,
    status,
    key === 'ArrowUp' ? target.id : siblings[targetIndex + 1]?.id,
  )
}

function askRouteAssignment() {
  if (!initialized) return
  const raw = queryValue(route.query.assignment)
  if (!raw) {
    if (selectedId.value !== null) {
      try {
        flushSave(selectedId.value)
      } catch (cause) {
        pageError.value =
          cause instanceof Error ? cause.message : 'Could not save your latest changes.'
        return
      }
    }
    selectedId.value = null
    return
  }
  const id = Number(raw)
  if (!Number.isSafeInteger(id) || id < 1) {
    if (selectedId.value !== null) {
      try {
        flushSave(selectedId.value)
      } catch (cause) {
        pageError.value =
          cause instanceof Error ? cause.message : 'Could not save your latest changes.'
        return
      }
    }
    selectedId.value = null
    const query = { ...route.query }
    delete query.assignment
    void router.replace({ path: route.path, query })
    return
  }
  if (assignments.value.length === 0) {
    selectedId.value = null
    const query = { ...route.query }
    delete query.assignment
    void router.replace({ path: route.path, query })
    return
  }
  if (selectedId.value !== null && selectedId.value !== id) {
    try {
      flushSave(selectedId.value)
    } catch (cause) {
      pageError.value =
        cause instanceof Error ? cause.message : 'Could not save your latest changes.'
      return
    }
  }
  if (assignments.value.some((item) => item.id === id)) selectedId.value = id
  else {
    selectedId.value = null
    const query = { ...route.query }
    delete query.assignment
    void router.replace({ path: route.path, query })
  }
}

function openCreateFromQuery() {
  if (route.query.create !== '1' && route.query.create !== '') return
  openCreate()
}

function handleShortcuts(event: KeyboardEvent) {
  const target = event.target
  if (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  )
    return
  if (event.key === 'n' || event.key === 'N') {
    event.preventDefault()
    openCreate()
  } else if (event.key === '/') {
    event.preventDefault()
    document.querySelector<HTMLInputElement>('[aria-label="Search assignments"]')?.focus()
  } else if (event.key === 'b' || event.key === 'B') view.value = 'board'
  else if (event.key === 'l' || event.key === 'L') view.value = 'list'
}

watch([view, statusFilter, courseFilter], syncUrl, { flush: 'post' })
watch(() => [route.query.assignment, assignments.value] as const, askRouteAssignment, {
  deep: true,
})
watch(() => route.query.create, openCreateFromQuery, { immediate: true })
watch(
  () => [route.query.status, route.query.course, route.query.view] as const,
  () => applyRouteQuery(),
)

onMounted(() => {
  try {
    refresh()
    const storedView = localStorage.getItem('hmns:assignments:view')
    if (route.query.view === 'board' || route.query.view === 'list')
      view.value = route.query.view as AssignmentView
    else if (storedView === 'board' || storedView === 'list') view.value = storedView
    initialized = true
    applyRouteQuery()
    openCreateFromQuery()
    askRouteAssignment()
    syncUrl()
    if (toastTimer) clearTimeout(toastTimer)
  } catch (cause) {
    pageError.value = cause instanceof Error ? cause.message : 'Could not load assignments.'
  }
  window.addEventListener('keydown', handleShortcuts)
})
onUnmounted(() => {
  window.removeEventListener('keydown', handleShortcuts)
  if (toastTimer) clearTimeout(toastTimer)
  try {
    flushSave()
  } catch (cause) {
    console.error('Could not flush assignment edits on close:', cause)
  }
})
</script>

<style scoped>
.assignments-page {
  display: grid;
  width: 100%;
  min-width: 0;
  gap: var(--space-6);
  padding-bottom: var(--space-8);
}
.assignments-page__header-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}
.assignment-view-switch {
  display: flex;
  gap: var(--space-1);
  padding: var(--space-1);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
}
.assignment-view-switch button {
  display: inline-flex;
  min-height: 2.4rem;
  align-items: center;
  gap: var(--space-1);
  padding: 0 var(--space-2);
  border: 0;
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--color-text-secondary);
  font: inherit;
  cursor: pointer;
}
.assignment-view-switch button[aria-pressed='true'] {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
.assignment-caught-up {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-success);
  border-radius: var(--radius-card);
  background: var(--color-success-soft);
  color: var(--color-text);
}
.assignment-caught-up svg {
  color: var(--color-success);
}
.assignment-caught-up a {
  margin-left: auto;
  color: var(--color-accent);
  font-weight: 600;
}
.assignment-empty {
  display: grid;
  min-height: 15rem;
  place-items: center;
  padding: var(--space-4);
}
.assignment-error {
  margin: 0;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-danger);
  border-radius: var(--radius-control);
  background: var(--color-danger-soft);
  color: var(--color-danger);
}
.assignment-grade-form {
  display: grid;
  gap: var(--space-4);
}
.assignment-grade-form p {
  margin: 0;
  color: var(--color-text-secondary);
}
.assignment-grade-form footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
}
.assignment-toast {
  position: fixed;
  z-index: 90;
  right: var(--space-4);
  bottom: var(--space-4);
  display: flex;
  align-items: center;
  gap: var(--space-2);
  max-width: min(28rem, calc(100vw - 2rem));
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-popover);
}
.assignment-view-enter-active,
.assignment-view-leave-active,
.assignment-toast-enter-active,
.assignment-toast-leave-active {
  transition:
    opacity var(--duration-fast) ease,
    transform var(--duration-fast) ease;
}
.assignment-view-enter-from,
.assignment-view-leave-to,
.assignment-toast-enter-from,
.assignment-toast-leave-to {
  opacity: 0;
  transform: translateY(6px);
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  clip-path: inset(50%);
  white-space: nowrap;
}
@media (max-width: 48rem) {
  .assignments-page__header-actions {
    width: 100%;
    justify-content: space-between;
  }

  .assignment-toast {
    right: var(--space-3);
    bottom: calc(4.25rem + env(safe-area-inset-bottom) + var(--space-3));
    left: var(--space-3);
  }
}
@media (max-width: 64rem) {
  .assignment-toast {
    right: var(--space-3);
    bottom: calc(4.25rem + env(safe-area-inset-bottom) + var(--space-3));
    left: var(--space-3);
  }
}
@media (prefers-reduced-motion: reduce) {
  .assignment-view-enter-active,
  .assignment-view-leave-active,
  .assignment-toast-enter-active,
  .assignment-toast-leave-active {
    transition: none;
  }
}
</style>
