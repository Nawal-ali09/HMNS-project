<template>
  <AppCard
    class="dashboard-card dashboard-card--tasks"
    aria-labelledby="dashboard-tasks-title"
  >
    <header class="dashboard-card__header">
      <div>
        <h2 id="dashboard-tasks-title">Tasks</h2>
        <p>Keep your next small steps in sight.</p>
      </div>
      <div
        class="dashboard-task-ring"
        :style="{ '--task-progress': `${progress}%` }"
        role="img"
        :aria-label="`${doneCount} of ${tasks.length} tasks done`"
      >
        <span>{{ doneCount }}/{{ tasks.length }}</span>
      </div>
    </header>
    <form class="dashboard-task-add" @submit.prevent="submit">
      <AppInput
        id="dashboard-task-input"
        v-model="draft"
        placeholder="Add a task…"
        aria-label="New task"
        autocomplete="off"
      />
      <AppButton type="submit" :disabled="!draft.trim()" aria-label="Add task"
        ><Plus :size="17" /> Add</AppButton
      >
    </form>
    <div v-if="error" class="dashboard-task-error" role="alert">
      <p class="dashboard-inline-error">{{ error }}</p>
      <AppButton variant="ghost" @click="emit('retry')">Try again</AppButton>
    </div>
    <div v-if="activeTasks.length" class="dashboard-task-list" role="list" aria-label="Open tasks">
      <div
        v-for="task in activeTasks"
        :key="task.id"
        class="dashboard-task-row"
        role="listitem"
        draggable="true"
        @dragstart="draggedId = task.id"
        @dragover.prevent
        @drop="dropOn(task.id)"
      >
        <button
          class="dashboard-task-check"
          type="button"
          :aria-label="`Complete ${task.text}`"
          @click="emit('toggle', task.id)"
        >
          <Check v-if="task.done" :size="15" />
        </button>
        <span class="dashboard-task-row__text">{{ task.text }}</span>
        <button
          class="dashboard-icon-button"
          type="button"
          :aria-label="`Delete ${task.text}`"
          @click="removeTask(task.id)"
        >
          <Trash2 :size="16" />
        </button>
      </div>
    </div>
    <AppEmptyState
      v-else-if="!completedTasks.length"
      title="Nothing on your list"
      description="Add one small step to get started."
    />
    <button
      v-if="completedTasks.length"
      class="dashboard-completed-toggle"
      type="button"
      :aria-expanded="showCompleted"
      @click="showCompleted = !showCompleted"
    >
      {{ showCompleted ? 'Hide' : 'Show' }} completed ({{ completedTasks.length }})
      <ChevronDown :size="15" :class="{ 'is-rotated': showCompleted }" />
    </button>
    <div
      v-if="showCompleted"
      class="dashboard-task-list dashboard-task-list--completed"
      role="list"
      aria-label="Completed tasks"
    >
      <div
        v-for="task in completedTasks"
        :key="task.id"
        class="dashboard-task-row is-done"
        role="listitem"
      >
        <button
          class="dashboard-task-check is-checked"
          type="button"
          :aria-label="`Reopen ${task.text}`"
          @click="emit('toggle', task.id)"
        >
          <Check :size="15" />
        </button>
        <span class="dashboard-task-row__text">{{ task.text }}</span>
        <button
          class="dashboard-icon-button"
          type="button"
          :aria-label="`Delete ${task.text}`"
          @click="removeTask(task.id)"
        >
          <Trash2 :size="16" />
        </button>
      </div>
    </div>
  </AppCard>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, ChevronDown, Plus, Trash2 } from '@lucide/vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppEmptyState from '@/components/ui/EmptyState.vue'
import AppInput from '@/components/ui/AppInput.vue'
import type { Task } from '@/services/localData'

const props = defineProps<{ tasks: Task[]; error?: string }>()
const emit = defineEmits<{
  add: [text: string]
  toggle: [id: number]
  delete: [id: number]
  reorder: [draggedId: number, beforeId?: number]
  retry: []
}>()
const draft = ref('')
const showCompleted = ref(false)
const draggedId = ref<number>()
const activeTasks = computed(() => props.tasks.filter((task) => !task.done))
const completedTasks = computed(() => props.tasks.filter((task) => task.done))
const doneCount = computed(() => completedTasks.value.length)
const progress = computed(() =>
  props.tasks.length ? (doneCount.value / props.tasks.length) * 100 : 0,
)

function submit() {
  if (!draft.value.trim()) return
  emit('add', draft.value)
  draft.value = ''
}
function removeTask(id: number) {
  if (window.confirm('Delete this task?')) emit('delete', id)
}
function dropOn(beforeId: number) {
  if (draggedId.value !== undefined && draggedId.value !== beforeId)
    emit('reorder', draggedId.value, beforeId)
  draggedId.value = undefined
}
</script>
