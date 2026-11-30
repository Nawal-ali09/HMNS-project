<template>
  <section class="assignment-checklist" aria-label="Assignment checklist">
    <header>
      <h3>Checklist</h3>
      <span>{{ completedCount }}/{{ items.length }}</span>
    </header>
    <ul>
      <li
        v-for="(item, index) in items"
        :key="item.id"
        draggable="true"
        @dragstart="draggedIndex = index"
        @dragover.prevent
        @drop="reorder(index)"
      >
        <input
          type="checkbox"
          :checked="item.done"
          :aria-label="`Mark ${item.text} ${item.done ? 'not done' : 'done'}`"
          @change="update(index, { done: ($event.target as HTMLInputElement).checked })"
        />
        <input
          class="ui-field"
          :value="item.text"
          :aria-label="`Checklist item ${index + 1}`"
          @input="update(index, { text: ($event.target as HTMLInputElement).value })"
        />
        <button type="button" :aria-label="`Remove ${item.text}`" @click="remove(index)">×</button>
      </li>
    </ul>
    <form class="assignment-checklist__add" @submit.prevent="add">
      <input v-model="draft" class="ui-field" placeholder="Add a checklist item" />
      <button type="submit" :disabled="!draft.trim()">Add item</button>
    </form>
    <AppButton
      v-if="items.length && completedCount === items.length"
      variant="secondary"
      @click="emit('submit')"
      >Mark as submitted</AppButton
    >
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import type { AssignmentChecklistItem } from '@/services/localData'

defineOptions({ name: 'AssignmentChecklist' })

const props = defineProps<{ modelValue?: AssignmentChecklistItem[] }>()
const emit = defineEmits<{
  'update:modelValue': [value: AssignmentChecklistItem[]]
  submit: []
}>()
const items = computed(() => props.modelValue ?? [])
const completedCount = computed(() => items.value.filter((item) => item.done).length)
const draft = ref('')
const draggedIndex = ref<number | null>(null)

function update(index: number, patch: Partial<AssignmentChecklistItem>) {
  emit(
    'update:modelValue',
    items.value.map((item, current) => (current === index ? { ...item, ...patch } : item)),
  )
}

function add() {
  const text = draft.value.trim()
  if (!text) return
  emit('update:modelValue', [...items.value, { id: crypto.randomUUID(), text, done: false }])
  draft.value = ''
}

function remove(index: number) {
  emit(
    'update:modelValue',
    items.value.filter((_, current) => current !== index),
  )
}

function reorder(index: number) {
  if (draggedIndex.value === null || draggedIndex.value === index) return
  const next = [...items.value]
  const [item] = next.splice(draggedIndex.value, 1)
  next.splice(index, 0, item)
  draggedIndex.value = null
  emit('update:modelValue', next)
}
</script>

<style scoped>
.assignment-checklist {
  display: grid;
  gap: var(--space-3);
}
.assignment-checklist header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--color-text-secondary);
}
.assignment-checklist h3 {
  margin: 0;
  color: var(--color-text);
  font-size: var(--text-h3);
}
.assignment-checklist ul {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.assignment-checklist li {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--space-2);
}
.assignment-checklist li input[type='checkbox'] {
  accent-color: var(--color-accent);
}
.assignment-checklist li button,
.assignment-checklist__add button {
  min-height: 2.5rem;
  padding: var(--space-1) var(--space-2);
  border: 0;
  border-radius: var(--radius-control);
  background: var(--color-surface-hover);
  color: var(--color-text);
  cursor: pointer;
}
.assignment-checklist__add {
  display: flex;
  gap: var(--space-2);
}
.assignment-checklist__add input {
  min-width: 0;
  flex: 1;
}
</style>
