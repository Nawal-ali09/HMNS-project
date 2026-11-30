<template>
  <article class="resource-row" :class="{ 'resource-row--selected': selected }">
    <input
      v-if="selectionMode"
      type="checkbox"
      :checked="selected"
      :aria-label="`Select ${resource.name}`"
      @change="emit('select')"
    />
    <span class="resource-row__icon" aria-hidden="true"><FileText :size="20" /></span>
    <button
      v-if="!editing"
      class="resource-row__name"
      :data-open-file="resource.id"
      @click="emit('open')"
    >
      <template v-for="(segment, index) in segments" :key="index"
        ><mark v-if="segment.match">{{ segment.text }}</mark
        ><template v-else>{{ segment.text }}</template></template
      >
    </button>
    <AppInput
      v-else
      :id="`resource-row-rename-${resource.id}`"
      :model-value="draft"
      aria-label="Rename PDF"
      @update:model-value="emit('update:draft', String($event ?? ''))"
      @keydown.enter.prevent="emit('saveName')"
      @keydown.esc.prevent="emit('cancelName')"
    />
    <span v-if="course" class="resource-row__course"
      ><StatusBadge :label="course.title" :tone="courseTone"
    /></span>
    <span class="resource-row__size">{{ formatBytes(resource.size ?? 0) }}</span>
    <span class="resource-row__date">{{ formatDate(resource.uploadedAt) }}</span>
    <button
      class="resource-row__star"
      :aria-label="resource.starred ? 'Unstar PDF' : 'Star PDF'"
      @click="emit('star')"
    >
      <Star :size="17" :fill="resource.starred ? 'currentColor' : 'none'" />
    </button>
    <a :href="resource.url" :download="resource.name" :aria-label="`Download ${resource.name}`"
      ><Download :size="17"
    /></a>
    <AppButton variant="ghost" @click="emit('rename')">Rename</AppButton>
    <AppButton variant="ghost" icon-only aria-label="Delete PDF" @click="emit('delete')"
      ><Trash2 :size="16"
    /></AppButton>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Download, FileText, Star, Trash2 } from '@lucide/vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import type { Course, Resource } from '@/services/localData'

const props = defineProps<{
  resource: Resource
  course?: Course
  selected: boolean
  query: string
  editing?: boolean
  draft?: string
  selectionMode?: boolean
}>()
const emit = defineEmits<{
  open: []
  star: []
  rename: []
  delete: []
  select: []
  'update:draft': [value: string]
  saveName: []
  cancelName: []
}>()
const courseTone = computed(() => courseToneMap[props.course?.color ?? ''] ?? 'accent')
const courseToneMap: Record<
  string,
  'accent' | 'info' | 'success' | 'warning' | 'danger' | 'neutral'
> = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  neutral: 'neutral',
}
const segments = computed(() => {
  const name = props.resource.name
  const query = props.query.trim()
  const index = query ? name.toLocaleLowerCase().indexOf(query.toLocaleLowerCase()) : -1
  return index < 0
    ? [{ text: name, match: false }]
    : [
        { text: name.slice(0, index), match: false },
        { text: name.slice(index, index + query.length), match: true },
        { text: name.slice(index + query.length), match: false },
      ].filter((segment) => segment.text)
})
function formatBytes(bytes: number) {
  return bytes < 1024 ** 2
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / 1024 ** 2).toFixed(1)} MB`
}
function formatDate(value?: string) {
  const date = new Date(value ?? '')
  return Number.isFinite(date.getTime())
    ? date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    : '—'
}
</script>

<style scoped>
.resource-row {
  display: grid;
  grid-template-columns: auto auto minmax(8rem, 1fr) auto auto auto auto auto auto auto;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
}
.resource-row--selected {
  background: var(--color-accent-soft);
}
.resource-row input {
  accent-color: var(--color-accent);
}
.resource-row__icon {
  color: var(--color-danger);
}
.resource-row__name {
  overflow: hidden;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text);
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}
.resource-row__name mark {
  background: var(--color-warning-soft);
  color: var(--color-text);
}
.resource-row__size,
.resource-row__date {
  color: var(--color-text-muted);
  font-size: var(--text-small);
  white-space: nowrap;
}
.resource-row__star,
.resource-row > a {
  display: grid;
  width: 2.5rem;
  height: 2.5rem;
  place-items: center;
  border: 0;
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--color-text-secondary);
  cursor: pointer;
}
.resource-row__star {
  color: var(--color-warning);
}
.resource-row__star:active {
  animation: row-star-pop var(--duration-fast) ease-out;
}
.resource-row > a:hover,
.resource-row__star:hover {
  background: var(--color-surface-hover);
}
@media (max-width: 63.99rem) {
  .resource-row {
    grid-template-columns: auto auto minmax(0, 1fr) auto auto;
  }
  .resource-row__course,
  .resource-row__size {
    display: none;
  }
}
@media (max-width: 48rem) {
  .resource-row {
    gap: var(--space-1);
  }
  .resource-row > :nth-child(8),
  .resource-row > :nth-child(9) {
    display: none;
  }
}
@media (pointer: coarse) {
  .resource-row :is(a, button) {
    min-width: 2.75rem;
    min-height: 2.75rem;
  }
}
@keyframes row-star-pop {
  50% {
    transform: scale(1.25);
  }
}
@media (prefers-reduced-motion: reduce) {
  .resource-row__star:active {
    animation: none;
  }
}
</style>
