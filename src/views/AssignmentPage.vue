<!-- src/views/AssignmentsPage.vue -->
<template>
  <AppShell>
    <div class="assignments-page">
      <AppPageHeader
        title="Assignments"
        subtitle="Keep track of your coursework and what’s coming up next."
      >
        <template #actions>
          <AppButton @click="openModal">
            <Plus :size="17" aria-hidden="true" />
            Add assignment
          </AppButton>
        </template>
      </AppPageHeader>

      <p v-if="pageError" class="assignment-error" role="alert">
        {{ pageError }}
        <AppButton variant="ghost" @click="fetchAssignments">Try again</AppButton>
      </p>

      <AppCard class="assignment-toolbar">
        <SearchField
          v-model="searchQuery"
          class="assignment-search"
          placeholder="Search assignments"
          label="Search assignments"
        />
        <label class="assignment-select">
          <select v-model="courseFilter" class="ui-field" aria-label="Filter by course">
            <option value="all">All courses</option>
            <option v-for="course in courseOptions" :key="course" :value="course">
              {{ course }}
            </option>
          </select>
        </label>
        <label class="assignment-select">
          <select v-model="statusFilter" class="ui-field" aria-label="Filter by status">
            <option value="all">All statuses</option>
            <option value="Pending">To do</option>
            <option value="Submitted">Submitted</option>
            <option value="Graded">Graded</option>
          </select>
        </label>
      </AppCard>

      <div class="assignment-list-heading">
        <p>
          {{ filteredAssignments.length }}
          {{ filteredAssignments.length === 1 ? 'assignment' : 'assignments' }}
        </p>
        <div class="assignment-list-actions">
          <AppButton
            variant="ghost"
            :aria-label="
              sortDirection === 'asc'
                ? 'Sort by due date, earliest first'
                : 'Sort by due date, latest first'
            "
            @click="sortDirection = sortDirection === 'asc' ? 'desc' : 'asc'"
          >
            <ArrowDown v-if="sortDirection === 'asc'" :size="16" aria-hidden="true" />
            <ArrowUp v-else :size="16" aria-hidden="true" />
            Due date
          </AppButton>
          <button
            v-if="hasActiveFilters"
            class="assignment-clear"
            type="button"
            @click="clearFilters"
          >
            Clear filters
          </button>
        </div>
      </div>

      <AppCard v-if="filteredAssignments.length" class="assignment-results">
        <div class="assignment-table-wrap">
          <table class="assignment-table">
            <thead>
              <tr>
                <th scope="col">Assignment</th>
                <th scope="col">Course</th>
                <th scope="col">Due date</th>
                <th scope="col">Status</th>
                <th scope="col"><span class="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(assignment, index) in filteredAssignments"
                :key="assignment.id ?? `${assignment.title}-${index}`"
                class="assignment-table__row"
              >
                <td class="assignment-title-cell">
                  <button
                    class="assignment-title-button"
                    type="button"
                    @click="openDetailsModal(assignment)"
                  >
                    {{ assignment.title }}
                  </button>
                </td>
                <td>{{ assignment.course }}</td>
                <td>{{ formatDate(assignment.dueDate) }}</td>
                <td>
                  <StatusBadge :tone="statusTone(assignment)">
                    {{ assignment.status === 'Pending' ? 'To do' : assignment.status }}
                  </StatusBadge>
                </td>
                <td>
                  <div class="assignment-row-actions">
                    <AppButton
                      variant="ghost"
                      icon-only
                      :aria-label="`Edit ${assignment.title}`"
                      @click.stop="editAssignment(assignment)"
                    >
                      <Pencil :size="17" aria-hidden="true" />
                    </AppButton>
                    <AppButton
                      variant="ghost"
                      icon-only
                      :aria-label="`Delete ${assignment.title}`"
                      @click.stop="deleteAssignment(assignment)"
                    >
                      <Trash2 :size="17" aria-hidden="true" />
                    </AppButton>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="assignment-mobile-list">
          <article
            v-for="(assignment, index) in filteredAssignments"
            :key="assignment.id ?? `mobile-${assignment.title}-${index}`"
            class="assignment-mobile-card"
          >
            <div class="assignment-mobile-card__top">
              <button
                class="assignment-title-button assignment-mobile-title"
                type="button"
                @click="openDetailsModal(assignment)"
              >
                {{ assignment.title }}
              </button>
              <StatusBadge :tone="statusTone(assignment)">
                {{ assignment.status === 'Pending' ? 'To do' : assignment.status }}
              </StatusBadge>
            </div>
            <p>{{ assignment.course }}</p>
            <p class="assignment-mobile-card__date">Due {{ formatDate(assignment.dueDate) }}</p>
            <div class="assignment-row-actions">
              <AppButton
                variant="ghost"
                icon-only
                :aria-label="`Edit ${assignment.title}`"
                @click.stop="editAssignment(assignment)"
              >
                <Pencil :size="17" aria-hidden="true" />
              </AppButton>
              <AppButton
                variant="ghost"
                icon-only
                :aria-label="`Delete ${assignment.title}`"
                @click.stop="deleteAssignment(assignment)"
              >
                <Trash2 :size="17" aria-hidden="true" />
              </AppButton>
            </div>
          </article>
        </div>
      </AppCard>

      <AppCard v-else class="assignment-empty-card">
        <AppEmptyState
          :title="assignments.length ? 'No matching assignments' : 'No assignments yet'"
          :description="
            assignments.length
              ? 'Try another search or clear your filters.'
              : 'Add an assignment to keep your deadlines in one place.'
          "
        >
          <template #icon><ClipboardList :size="23" aria-hidden="true" /></template>
          <template #action>
            <AppButton
              v-if="assignments.length && hasActiveFilters"
              variant="secondary"
              @click="clearFilters"
            >
              Clear filters
            </AppButton>
            <AppButton v-else @click="openModal">
              <Plus :size="17" aria-hidden="true" />
              Add assignment
            </AppButton>
          </template>
        </AppEmptyState>
      </AppCard>

      <AppModal
        :open="showModal"
        :title="isEditing ? 'Edit assignment' : 'Add assignment'"
        description="Add the details you need to stay on top of this coursework."
        @close="closeModal"
      >
        <form class="assignment-form" @submit.prevent="saveAssignment">
          <p v-if="formError" class="assignment-error" role="alert">{{ formError }}</p>
          <AppField for-id="assignment-title" label="Title" required>
            <AppInput
              id="assignment-title"
              v-model="form.title"
              placeholder="e.g. Research essay"
              required
            />
          </AppField>
          <AppField for-id="assignment-course" label="Course" required>
            <AppInput
              id="assignment-course"
              v-model="form.course"
              placeholder="e.g. Biology 101"
              required
            />
          </AppField>
          <AppField for-id="assignment-due-date" label="Due date" required>
            <AppInput id="assignment-due-date" v-model="form.dueDate" type="date" required />
          </AppField>
          <AppField for-id="assignment-status" label="Status">
            <select id="assignment-status" v-model="form.status" class="ui-field">
              <option value="Pending">To do</option>
              <option value="Submitted">Submitted</option>
              <option value="Graded">Graded</option>
            </select>
          </AppField>
          <div class="assignment-form__actions">
            <AppButton variant="secondary" type="button" @click="closeModal">Cancel</AppButton>
            <AppButton type="submit" :loading="isSaving">
              {{ isEditing ? 'Save changes' : 'Add assignment' }}
            </AppButton>
          </div>
        </form>
      </AppModal>

      <AppModal :open="showDetailsModal" title="Assignment details" @close="closeDetailsModal">
        <dl v-if="selectedAssignment" class="assignment-details">
          <div>
            <dt>Title</dt>
            <dd>{{ selectedAssignment.title }}</dd>
          </div>
          <div>
            <dt>Course</dt>
            <dd>{{ selectedAssignment.course }}</dd>
          </div>
          <div>
            <dt>Due date</dt>
            <dd>{{ formatDate(selectedAssignment.dueDate) }}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <StatusBadge :tone="statusTone(selectedAssignment)">
                {{ selectedAssignment.status === 'Pending' ? 'To do' : selectedAssignment.status }}
              </StatusBadge>
            </dd>
          </div>
        </dl>
        <template #footer>
          <AppButton variant="secondary" @click="closeDetailsModal">Close</AppButton>
          <AppButton
            v-if="selectedAssignment"
            @click="editSelectedAssignment"
          >
            <Pencil :size="16" aria-hidden="true" />
            Edit assignment
          </AppButton>
        </template>
      </AppModal>
    </div>
  </AppShell>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { localData } from '@/services/localData'
import AppShell from '@/components/AppShell.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import AppField from '@/components/ui/AppField.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppPageHeader from '@/components/ui/AppPageHeader.vue'
import SearchField from '@/components/ui/SearchField.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import { ArrowDown, ArrowUp, ClipboardList, Pencil, Plus, Trash2 } from '@lucide/vue'

interface Assignment {
  id?: number
  title: string
  course: string
  dueDate: string
  status: string
}

// === Sidebar, search, and logout ===
const router = useRouter()
const route = useRoute()
const searchQuery = ref('')
const courseFilter = ref('all')
const statusFilter = ref('all')
const sortDirection = ref<'asc' | 'desc'>('asc')

// === Modal state ===
const showModal = ref(false)
const isEditing = ref(false)
const editId = ref<number | null>(null)
const isSaving = ref(false)
const formError = ref('')
const pageError = ref('')

const form = ref<Assignment>({
  title: '',
  course: '',
  dueDate: '',
  status: 'Pending',
})

function closeModal() {
  showModal.value = false
  form.value = {
    title: '',
    course: '',
    dueDate: '',
    status: 'Pending',
  }
  formError.value = ''
}

// === Assignments logic ===
const assignments = ref<Assignment[]>([])

async function sendFSMRequest(transition: string, data?: Partial<Assignment>) {
  try {
    if (transition === 'FETCH_ASSIGNMENTS') {
      return { success: true, assignments: localData.assignments.list() }
    }
    if (transition === 'ADD_ASSIGNMENT' && data && isAssignment(data)) {
      localData.assignments.add({
        title: data.title,
        course: data.course,
        dueDate: data.dueDate,
        status: data.status,
      })
    } else if (transition === 'UPDATE_ASSIGNMENT' && data?.id && isAssignment(data)) {
      const { id, ...assignment } = data
      localData.assignments.update(id, assignment)
    } else if (transition === 'DELETE_ASSIGNMENT' && data?.id) {
      localData.assignments.delete(data.id)
    }
    return { success: true, assignments: localData.assignments.list() }
  } catch (err) {
    console.error(`❌ FSM Error during ${transition}:`, err)
    return { success: false, assignments: [], error: err }
  }
}

function isAssignment(value: Partial<Assignment>): value is Assignment {
  return (
    typeof value.title === 'string' &&
    typeof value.course === 'string' &&
    typeof value.dueDate === 'string' &&
    typeof value.status === 'string'
  )
}

async function fetchAssignments() {
  const result = await sendFSMRequest('FETCH_ASSIGNMENTS')
  if (result.success) {
    assignments.value = result.assignments
    pageError.value = ''
  } else {
    pageError.value = 'Could not load assignments from browser storage.'
  }
}

async function saveAssignment() {
  const payload = { ...form.value }
  formError.value = ''
  isSaving.value = true

  try {
    let result
    if (isEditing.value && editId.value !== null) {
      payload.id = editId.value
      result = await sendFSMRequest('UPDATE_ASSIGNMENT', payload)
    } else {
      result = await sendFSMRequest('ADD_ASSIGNMENT', payload)
    }

    if (!result.success) {
      throw result.error instanceof Error
        ? result.error
        : new Error('Could not save this assignment.')
    }

    closeModal()
    await fetchAssignments()
  } catch (err) {
    formError.value = err instanceof Error ? err.message : 'Could not save this assignment.'
    console.error('Error saving assignment:', err)
  } finally {
    isSaving.value = false
  }
}

async function deleteAssignment(assignment: Assignment) {
  if (!assignment.id || !confirm(`Delete "${assignment.title}"? This cannot be undone.`)) return

  try {
    const result = await sendFSMRequest('DELETE_ASSIGNMENT', { id: assignment.id })
    if (!result.success) {
      throw result.error instanceof Error
        ? result.error
        : new Error('Could not delete this assignment.')
    }
    await fetchAssignments()
  } catch (err) {
    pageError.value = err instanceof Error ? err.message : 'Could not delete this assignment.'
    console.error('Error deleting assignment:', err)
  }
}

function editAssignment(assignment: Assignment) {
  form.value = { ...assignment, dueDate: assignment.dueDate.split('T')[0] }
  isEditing.value = true
  editId.value = assignment.id ?? null
  formError.value = ''
  showModal.value = true
}

function formatDate(d: string) {
  if (!d) return 'No date'
  return new Date(`${d.split('T')[0]}T00:00:00`).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

// === Details modal ===
const showDetailsModal = ref(false)
const selectedAssignment = ref<Assignment | null>(null)

function openDetailsModal(assignment: Assignment) {
  selectedAssignment.value = assignment
  showDetailsModal.value = true
}

function closeDetailsModal() {
  showDetailsModal.value = false
  selectedAssignment.value = null
}

function editSelectedAssignment() {
  if (!selectedAssignment.value) return
  editAssignment(selectedAssignment.value)
  closeDetailsModal()
}

const courseOptions = computed(() =>
  [...new Set(assignments.value.map((assignment) => assignment.course).filter(Boolean))].sort(),
)

const filteredAssignments = computed(() => {
  const query = searchQuery.value.trim().toLocaleLowerCase()
  const filtered = assignments.value.filter((assignment) => {
    const matchesSearch =
      !query ||
      `${assignment.title} ${assignment.course} ${assignment.status} ${assignment.dueDate}`
        .toLocaleLowerCase()
        .includes(query)
    const matchesCourse = courseFilter.value === 'all' || assignment.course === courseFilter.value
    const matchesStatus = statusFilter.value === 'all' || assignment.status === statusFilter.value
    return matchesSearch && matchesCourse && matchesStatus
  })

  return filtered.sort((a, b) => {
    const difference = a.dueDate.localeCompare(b.dueDate)
    return sortDirection.value === 'asc' ? difference : -difference
  })
})

const hasActiveFilters = computed(
  () => !!searchQuery.value.trim() || courseFilter.value !== 'all' || statusFilter.value !== 'all',
)

function clearFilters() {
  searchQuery.value = ''
  courseFilter.value = 'all'
  statusFilter.value = 'all'
}

function statusTone(assignment: Assignment): 'accent' | 'success' | 'info' | 'danger' | 'warning' {
  const status = assignment.status.toLowerCase()
  if (status === 'graded') return 'success'
  if (status === 'submitted') return 'info'
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const dueDate = new Date(`${assignment.dueDate.split('T')[0]}T00:00:00`)
  const daysUntilDue = Math.round((dueDate.getTime() - today.getTime()) / 86_400_000)
  if (daysUntilDue < 0) return 'danger'
  if (daysUntilDue <= 3) return 'warning'
  return 'accent'
}

function openModal() {
  isEditing.value = false
  editId.value = null
  formError.value = ''
  form.value = { title: '', course: '', dueDate: '', status: 'Pending' }
  showModal.value = true
}

watch(
  () => route.query.create,
  (shouldCreate) => {
    if (shouldCreate === '1' || shouldCreate === '') {
      openModal()
      const courseId = Number(route.query.course)
      if (Number.isSafeInteger(courseId) && courseId > 0) {
        try {
          form.value.course =
            localData.courses.list().find((course) => course.id === courseId)?.title ??
            String(route.query.course)
        } catch (error) {
          formError.value =
            error instanceof Error ? error.message : 'Could not load the selected course.'
          console.error('Failed to prefill the assignment course:', error)
        }
      }
      const query = { ...route.query }
      delete query.create
      router.replace({ path: route.path, query })
    }
  },
  { immediate: true },
)

onMounted(fetchAssignments)
</script>

<style scoped>
.assignments-page {
  display: grid;
  gap: var(--space-6);
  width: 100%;
  min-width: 0;
  padding-bottom: var(--space-8);
}

.assignment-toolbar {
  display: grid;
  grid-template-columns: minmax(14rem, 1fr) repeat(2, minmax(10rem, 13rem));
  align-items: end;
  gap: var(--space-3);
  padding: var(--space-4);
}

.assignment-search {
  width: 100%;
}

.assignment-select {
  display: grid;
  gap: var(--space-2);
  color: var(--color-text-secondary);
  font-size: var(--text-small);
  font-weight: 600;
}

.assignment-list-heading,
.assignment-list-actions,
.assignment-row-actions,
.assignment-form__actions {
  display: flex;
  align-items: center;
}

.assignment-list-heading {
  justify-content: space-between;
  gap: var(--space-3);
  margin-bottom: calc(var(--space-4) * -1);
}

.assignment-list-heading p {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--text-small);
}

.assignment-list-actions {
  gap: var(--space-2);
}

.assignment-clear {
  min-height: 2.75rem;
  padding: 0 var(--space-3);
  border: 0;
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--color-accent);
  font: inherit;
  cursor: pointer;
}

.assignment-clear:hover {
  background: var(--color-accent-soft);
}

.assignment-results {
  display: block;
  overflow: hidden;
  padding: 0;
}

.assignment-table-wrap {
  overflow-x: auto;
}

.assignment-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.assignment-table th {
  padding: var(--space-4);
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: var(--text-small);
  font-weight: 600;
  white-space: nowrap;
}

.assignment-table td {
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  font-size: var(--text-small);
}

.assignment-table__row {
  cursor: pointer;
  transition: background var(--duration-fast) ease;
}

.assignment-table__row:last-child td {
  border-bottom: 0;
}

.assignment-table__row:hover {
  background: var(--color-surface-hover);
}

.assignment-title-cell {
  width: 38%;
}

.assignment-title-button {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text);
  font: inherit;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}

.assignment-title-button:hover {
  color: var(--color-accent);
}

.assignment-title-button:focus-visible {
  border-radius: var(--radius-control);
  outline: 2px solid var(--color-accent);
  outline-offset: var(--space-1);
}

.assignment-row-actions {
  justify-content: flex-end;
  gap: var(--space-1);
}

.assignment-mobile-list {
  display: none;
}

.assignment-empty-card {
  display: grid;
  min-height: 15rem;
  place-items: center;
}

.assignment-error {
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

.assignment-form {
  display: grid;
  gap: var(--space-4);
}

.assignment-form__actions {
  justify-content: flex-end;
  gap: var(--space-2);
  margin-top: var(--space-2);
}

.assignment-details {
  display: grid;
  gap: var(--space-4);
  margin: 0;
}

.assignment-details > div {
  display: grid;
  gap: var(--space-1);
}

.assignment-details dt {
  color: var(--color-text-muted);
  font-size: var(--text-small);
}

.assignment-details dd {
  margin: 0;
  color: var(--color-text);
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

@media (max-width: 48rem) {
  .assignment-toolbar {
    grid-template-columns: 1fr 1fr;
  }

  .assignment-search {
    grid-column: 1 / -1;
  }
}

@media (max-width: 40rem) {
  .assignment-toolbar {
    grid-template-columns: 1fr;
  }

  .assignment-search {
    grid-column: auto;
  }

  .assignment-table-wrap {
    display: none;
  }

  .assignment-mobile-list {
    display: grid;
  }

  .assignment-mobile-card {
    display: grid;
    gap: var(--space-2);
    padding: var(--space-4);
    border-bottom: 1px solid var(--color-border);
  }

  .assignment-mobile-card:last-child {
    border-bottom: 0;
  }

  .assignment-mobile-card__top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-3);
  }

  .assignment-mobile-title {
    font-size: var(--text-h3);
  }

  .assignment-mobile-card p {
    margin: 0;
    color: var(--color-text-secondary);
    font-size: var(--text-small);
  }

  .assignment-mobile-card__date {
    color: var(--color-text-muted) !important;
  }

  .assignment-mobile-card .assignment-row-actions {
    justify-content: flex-start;
    margin-left: calc(var(--space-2) * -1);
  }

  .assignment-list-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .assignment-error {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
