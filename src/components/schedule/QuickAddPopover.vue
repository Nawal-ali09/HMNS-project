<template>
  <AppModal :open="open" title="Quick add event" @close="emit('close')">
    <form class="quick-add" @submit.prevent="submit">
      <AppField for-id="quick-event-title" label="Title" required>
        <AppInput
          id="quick-event-title"
          v-model="title"
          placeholder="What are you planning?"
          required
        />
      </AppField>
      <AppField for-id="quick-event-course" label="Course or personal">
        <select id="quick-event-course" v-model="courseId" class="ui-field">
          <option value="">Personal event</option>
          <option v-for="course in courses" :key="course.id" :value="String(course.id)">
            {{ course.title }}
          </option>
        </select>
      </AppField>
      <div class="quick-add__time">
        <AppField for-id="quick-event-start" label="Start"
          ><AppInput id="quick-event-start" v-model="start" type="time" required
        /></AppField>
        <AppField for-id="quick-event-end" label="End"
          ><AppInput id="quick-event-end" v-model="end" type="time" required
        /></AppField>
      </div>
      <p v-if="error" class="quick-add__error" role="alert">{{ error }}</p>
      <footer>
        <AppButton
          variant="ghost"
          type="button"
          @click="emit('more', { title, start, end, courseId: courseId ? Number(courseId) : null })"
          >More options</AppButton
        >
        <AppButton variant="secondary" type="button" @click="emit('close')">Cancel</AppButton>
        <AppButton type="submit">Add event</AppButton>
      </footer>
    </form>
  </AppModal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppField from '@/components/ui/AppField.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppModal from '@/components/ui/AppModal.vue'
import type { Course } from '@/services/localData'

const props = defineProps<{
  open: boolean
  courses: Course[]
  initialStart: string
  initialEnd: string
  initialCourseId?: number
}>()
const emit = defineEmits<{
  close: []
  more: [payload: { title: string; start: string; end: string; courseId: number | null }]
  save: [payload: { title: string; start: string; end: string; courseId: number | null }]
}>()
const title = ref('')
const courseId = ref('')
const start = ref('09:00')
const end = ref('10:00')
const error = ref('')
watch(
  () => [props.open, props.initialStart, props.initialEnd, props.initialCourseId] as const,
  ([open, startValue, endValue, course]) => {
    if (!open) return
    title.value = ''
    start.value = startValue
    end.value = endValue
    courseId.value = course ? String(course) : ''
    error.value = ''
  },
  { immediate: true },
)
function submit() {
  error.value = ''
  if (end.value <= start.value) {
    error.value = 'End time must be after the start time.'
    return
  }
  emit('save', {
    title: title.value.trim(),
    start: start.value,
    end: end.value,
    courseId: courseId.value ? Number(courseId.value) : null,
  })
}
</script>

<style scoped>
.quick-add {
  display: grid;
  gap: var(--space-4);
}
.quick-add__time {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
}
.quick-add__error {
  margin: 0;
  color: var(--color-danger);
}
.quick-add footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-2);
  padding-top: var(--space-2);
}
@media (max-width: 30rem) {
  .quick-add__time {
    grid-template-columns: 1fr;
  }
}
</style>
