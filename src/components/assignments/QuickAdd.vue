<template>
  <form class="assignment-quick-add" @submit.prevent="submit">
    <AppInput
      id="assignment-quick-add-title"
      ref="titleInput"
      :model-value="title"
      placeholder="Quick add: e.g. Biology essay tomorrow"
      aria-label="Quick-add assignment title"
      autocomplete="off"
      @update:model-value="title = String($event ?? '')"
    />
    <label class="assignment-quick-add__course">
      <span class="sr-only">Course</span>
      <select v-model="course" class="ui-field" aria-label="Quick-add course">
        <option value="">Choose course</option>
        <option v-for="item in courses" :key="item.title" :value="item.title">
          {{ item.emoji ? `${item.emoji} ` : '' }}{{ item.title }}
        </option>
      </select>
    </label>
    <label class="assignment-quick-add__date">
      <span class="sr-only">Due date</span>
      <input v-model="manualDate" class="ui-field" type="date" aria-label="Quick-add due date" />
    </label>
    <AppButton type="submit" :disabled="!title.trim()">Add</AppButton>
    <span v-if="parsed" class="assignment-quick-add__understood" aria-live="polite">
      Due {{ parsed.label }}<template v-if="parsed.title"> · “{{ parsed.title }}”</template>
    </span>
  </form>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import { parseDueDateShortcut } from '@/composables/useAssignments'
import type { Course } from '@/services/localData'

const props = defineProps<{ courses: Course[]; initialCourse?: string }>()
const emit = defineEmits<{
  add: [payload: { title: string; course: string; dueDate: string }]
}>()
const title = ref('')
const course = ref(props.initialCourse ?? '')
const manualDate = ref('')
const titleInput = ref<InstanceType<typeof AppInput> | null>(null)
const parsed = computed(() => parseDueDateShortcut(title.value))

function focus() {
  const element = titleInput.value?.$el
  if (element instanceof HTMLInputElement) element.focus()
  else element?.querySelector('input')?.focus()
}

function submit() {
  const parsedValue = parsed.value
  const cleanTitle = parsedValue?.title || title.value.trim()
  if (!cleanTitle) return
  emit('add', {
    title: cleanTitle,
    course: course.value,
    dueDate: manualDate.value || parsedValue?.dueDate || '',
  })
  title.value = ''
  manualDate.value = ''
  focus()
}

defineExpose({ focus })
</script>

<style scoped>
.assignment-quick-add {
  display: grid;
  grid-template-columns: minmax(12rem, 1fr) minmax(10rem, 15rem) minmax(9rem, 12rem) auto;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
}
.assignment-quick-add__understood {
  grid-column: 1 / -1;
  color: var(--color-accent);
  font-size: var(--text-small);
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
  .assignment-quick-add {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .assignment-quick-add__course,
  .assignment-quick-add__date {
    grid-column: 1 / -1;
  }
}
</style>
