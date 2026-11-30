<template>
  <AppModal
    :open="open"
    :title="course ? 'Edit course' : 'Add course'"
    description="Create a course space for the things connected to this class."
    @close="$emit('close')"
  >
    <form class="course-form" @submit.prevent="$emit('save', { ...draft })">
      <div class="course-form__preview" :class="`course-color--${draft.color}`">
        <span class="course-form__preview-icon">
          <CourseIcon :emoji="draft.emoji" :size="30" />
        </span>
        <div>
          <strong>{{ draft.title || 'Course name' }}</strong>
          <small>{{ draft.instructor || 'Instructor' }}</small>
        </div>
      </div>
      <p v-if="error" class="courses-error" role="alert">{{ error }}</p>
      <AppField for-id="course-title" label="Course name" required>
        <AppInput
          id="course-title"
          v-model="draft.title"
          placeholder="e.g. Introduction to Biology"
          maxlength="120"
          required
        />
      </AppField>
      <AppField for-id="course-instructor" label="Instructor" required>
        <AppInput
          id="course-instructor"
          v-model="draft.instructor"
          placeholder="e.g. Dr. Taylor"
          maxlength="120"
          required
        />
      </AppField>
      <AppField for-id="course-category" label="Category" required>
        <AppInput
          id="course-category"
          v-model="draft.category"
          placeholder="e.g. Science"
          maxlength="80"
          required
        />
      </AppField>
      <AppField for-id="course-status" label="Status" required>
        <select id="course-status" v-model="draft.status" class="ui-field" required>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="archived">Archived</option>
        </select>
      </AppField>
      <div class="course-form__field">
        <span class="course-form__label">Course emoji</span>
        <EmojiPicker v-model="draft.emoji" />
      </div>
      <div class="course-form__field">
        <span class="course-form__label">Banner color</span>
        <div class="course-color-options" role="group" aria-label="Choose banner color">
          <button
            v-for="color in colors"
            :key="color"
            type="button"
            :class="[
              `course-color-swatch course-color--${color}`,
              { 'is-selected': draft.color === color },
            ]"
            :aria-label="`${color} banner color`"
            :aria-pressed="draft.color === color"
            @click="draft.color = color"
          />
        </div>
      </div>
      <div class="course-form__actions">
        <AppButton variant="secondary" type="button" @click="$emit('close')">Cancel</AppButton>
        <AppButton type="submit" :loading="saving">
          {{ course ? 'Save changes' : 'Add course' }}
        </AppButton>
      </div>
    </form>
  </AppModal>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppField from '@/components/ui/AppField.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppModal from '@/components/ui/AppModal.vue'
import CourseIcon from '@/components/courses/CourseIcon.vue'
import EmojiPicker from '@/components/courses/EmojiPicker.vue'
import type { Course, CourseColor, CourseStatus } from '@/services/localData'

interface CourseDraft {
  title: string
  instructor: string
  category: string
  status: CourseStatus
  emoji: string
  color: CourseColor
}

const props = defineProps<{
  open: boolean
  course: Course | null
  saving?: boolean
  error?: string
}>()
defineEmits<{
  close: []
  save: [course: CourseDraft]
}>()

const colors: CourseColor[] = [
  'accent',
  'info',
  'success',
  'warning',
  'danger',
  'warm',
  'neutral',
  'blue',
]
const emojis = ['📚', '🧪', '🌍', '💻', '🎨', '🧠', '🩺', '⭐']
const draft = reactive<CourseDraft>(createDraft(null))

function createDraft(course: Course | null): CourseDraft {
  if (course) {
    return {
      title: course.title,
      instructor: course.instructor,
      category: course.category,
      status: course.status,
      emoji: course.emoji || '📚',
      color: course.color || 'accent',
    }
  }
  return {
    title: '',
    instructor: '',
    category: 'Uncategorized',
    status: 'active',
    emoji: emojis[Math.floor(Math.random() * emojis.length)],
    color: colors[Math.floor(Math.random() * colors.length)],
  }
}

watch(
  () => [props.open, props.course] as const,
  ([open, course]) => {
    if (open) Object.assign(draft, createDraft(course))
  },
)
</script>
