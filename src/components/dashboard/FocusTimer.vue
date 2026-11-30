<template>
  <section class="dashboard-focus-timer" aria-labelledby="dashboard-timer-title">
    <div class="dashboard-focus-timer__top">
      <div>
        <h3 id="dashboard-timer-title">Focus timer</h3>
        <p>Study in a focused block, then take a break.</p>
      </div>
      <select
        v-model="selectedCourseId"
        class="ui-field dashboard-focus-timer__course"
        aria-label="Course for this study session"
        :disabled="isActive"
        @change="updateCourse"
      >
        <option value="">No course</option>
        <option v-for="course in courses" :key="course.id" :value="String(course.id)">
          {{ course.title }}
        </option>
      </select>
    </div>
    <div
      role="timer"
      class="dashboard-focus-timer__clock"
      :class="{ 'is-pulsing': completionPulse }"
      aria-label="Timer remaining"
    >
      {{ formattedTime }}
    </div>
    <div class="dashboard-focus-timer__controls">
      <label class="visually-hidden" for="dashboard-timer-duration">Timer duration</label>
      <select
        id="dashboard-timer-duration"
        class="ui-field dashboard-focus-timer__duration"
        :value="durationMinutes"
        :disabled="isActive"
        @change="changeDuration"
      >
        <option :value="15">15 minutes</option>
        <option :value="25">25 minutes</option>
        <option :value="45">45 minutes</option>
      </select>
      <AppButton @click="toggleTimer">
        <Pause v-if="status === 'running'" :size="17" /> <Play v-else :size="17" />
        {{ status === 'running' ? 'Pause' : status === 'paused' ? 'Resume' : 'Start focus' }}
      </AppButton>
      <AppButton variant="ghost" :disabled="!isActive" @click="resetTimer"
        ><RotateCcw :size="16" /> Reset</AppButton
      >
    </div>
    <p v-if="error" class="dashboard-inline-error" role="alert">{{ error }}</p>
    <AppButton v-if="error" variant="ghost" @click="retry">Try again</AppButton>
    <span class="visually-hidden" aria-live="polite">{{ announcement }}</span>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { Pause, Play, RotateCcw } from '@lucide/vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useFocusTimer } from '@/composables/useFocusTimer'
import type { Course } from '@/services/localData'

defineProps<{ courses: Course[] }>()
const emit = defineEmits<{ complete: [] }>()
const completionPulse = ref(false)
const announcement = ref('')
const selectedCourseId = ref('')
const {
  status,
  durationMinutes,
  courseId,
  formattedTime,
  isActive,
  error,
  retry,
  toggle,
  reset,
  setDuration,
  setCourse,
} = useFocusTimer(() => {
  completionPulse.value = true
  announcement.value = 'Focus session complete. Your study time was saved.'
  emit('complete')
  window.setTimeout(() => (completionPulse.value = false), 800)
})
const courseIdValue = computed(() => courseId.value)

watch(
  courseIdValue,
  (id) => {
    selectedCourseId.value = id === undefined ? '' : String(id)
  },
  { immediate: true },
)
onMounted(() => {
  if (status.value === 'running') announcement.value = 'Focus timer resumed.'
})

function updateCourse() {
  setCourse(selectedCourseId.value ? Number(selectedCourseId.value) : undefined)
}
function changeDuration(event: Event) {
  const value = Number((event.target as HTMLSelectElement).value)
  setDuration(value)
}
function toggleTimer() {
  const wasRunning = status.value === 'running'
  const wasPaused = status.value === 'paused'
  toggle(selectedCourseId.value ? Number(selectedCourseId.value) : undefined)
  announcement.value = wasRunning
    ? 'Focus timer paused.'
    : wasPaused
      ? 'Focus timer resumed.'
      : 'Focus timer started.'
}
function resetTimer() {
  reset()
  announcement.value = 'Focus timer reset. Study time was saved if at least one minute elapsed.'
}
</script>
