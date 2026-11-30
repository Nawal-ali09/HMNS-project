<template>
  <AppModal
    :open="open"
    :title="editing ? 'Edit assignment' : 'Add assignment'"
    description="Keep the details you need close to the deadline."
    @close="emit('close')"
  >
    <form class="assignment-form" @submit.prevent="submit">
      <AppField for-id="assignment-form-title" label="Title" required :error="errors.title">
        <AppInput
          id="assignment-form-title"
          v-model="draft.title"
          placeholder="e.g. Research essay"
          required
          @blur="validate"
        />
      </AppField>
      <AppField for-id="assignment-form-course" label="Course">
        <select id="assignment-form-course" v-model="draft.course" class="ui-field">
          <option value="">No course</option>
          <option v-for="course in courses" :key="course.id" :value="course.title">
            {{ course.title }}
          </option>
          <option
            v-if="draft.course && !courses.some((course) => course.title === draft.course)"
            :value="draft.course"
          >
            {{ draft.course }}
          </option>
        </select>
      </AppField>
      <AppField for-id="assignment-form-due" label="Due date and time">
        <AppInput id="assignment-form-due" v-model="draft.dueDate" type="datetime-local" />
      </AppField>
      <AppField for-id="assignment-form-priority" label="Priority">
        <select id="assignment-form-priority" v-model="draft.priority" class="ui-field">
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </AppField>
      <AppField for-id="assignment-form-notes" label="Notes">
        <AppTextarea
          id="assignment-form-notes"
          v-model="draft.notes"
          :rows="4"
          placeholder="Optional notes"
        />
      </AppField>
      <p v-if="errors.form" class="assignment-form__error" role="alert">{{ errors.form }}</p>
      <footer class="assignment-form__actions">
        <AppButton variant="secondary" type="button" @click="emit('close')">Cancel</AppButton>
        <AppButton type="submit">{{ editing ? 'Save changes' : 'Add assignment' }}</AppButton>
      </footer>
    </form>
  </AppModal>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppField from '@/components/ui/AppField.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppTextarea from '@/components/ui/AppTextarea.vue'
import type { Assignment, Course } from '@/services/localData'

const props = defineProps<{
  open: boolean
  editing: boolean
  assignment: Assignment | null
  courses: Course[]
  initialCourse?: string
}>()
const emit = defineEmits<{
  close: []
  save: [payload: Omit<Assignment, 'id'>]
}>()
const draft = reactive({
  title: '',
  course: '',
  dueDate: '',
  priority: 'medium' as NonNullable<Assignment['priority']>,
  notes: '',
})
const errors = reactive({ title: '', form: '' })

watch(
  () => [props.open, props.assignment, props.initialCourse] as const,
  ([open]) => {
    if (!open) return
    const assignment = props.assignment
    draft.title = assignment?.title ?? ''
    draft.course = assignment?.course ?? props.initialCourse ?? ''
    draft.dueDate = assignment?.dueDate
      ? assignment.dueDate.includes('T')
        ? assignment.dueDate.slice(0, 16)
        : `${assignment.dueDate}T23:59`
      : ''
    draft.priority = assignment?.priority ?? 'medium'
    draft.notes = assignment?.notes ?? ''
    errors.title = ''
    errors.form = ''
  },
  { immediate: true },
)

function validate() {
  errors.title = draft.title.trim() ? '' : 'Enter an assignment title.'
  return !errors.title
}

function submit() {
  errors.form = ''
  if (!validate()) return
  const existing = { ...props.assignment }
  delete existing.id
  emit('save', {
    ...existing,
    title: draft.title.trim(),
    course: draft.course,
    dueDate: draft.dueDate,
    priority: draft.priority,
    notes: draft.notes,
    status: props.assignment?.status ?? 'Pending',
    checklist: props.assignment?.checklist ?? [],
    completedAt: props.assignment?.completedAt,
    grade: props.assignment?.grade,
    order: props.assignment?.order,
  })
}
</script>

<style scoped>
.assignment-form {
  display: grid;
  gap: var(--space-4);
}
.assignment-form__error {
  margin: 0;
  color: var(--color-danger);
}
.assignment-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
}
</style>
