<template>
  <article class="resource-card" :class="{ 'resource-card--selected': selected }">
    <label v-if="selectionMode" class="resource-card__select">
      <input
        type="checkbox"
        :checked="selected"
        :aria-label="`Select ${resource.name}`"
        @change="emit('select')"
      />
    </label>
    <button
      class="resource-card__star"
      :aria-label="resource.starred ? 'Unstar PDF' : 'Star PDF'"
      @click="emit('star')"
    >
      <Star :size="18" :fill="resource.starred ? 'currentColor' : 'none'" aria-hidden="true" />
    </button>
    <button
      class="resource-card__open"
      :data-open-file="resource.id"
      :aria-label="`Open ${resource.name}`"
      @click="emit('open')"
    >
      <div class="resource-card__paper" :class="`course-paper--${course?.color ?? 'accent'}`">
        <span>{{ initials }}</span>
        <small>PDF</small>
      </div>
      <strong v-if="!editing" class="resource-card__name"
        ><template v-for="(segment, index) in segments" :key="index"
          ><mark v-if="segment.match">{{ segment.text }}</mark
          ><template v-else>{{ segment.text }}</template></template
        ></strong
      >
    </button>
    <AppInput
      v-if="editing"
      id="resource-card-rename"
      :model-value="draft"
      aria-label="Rename PDF"
      @update:model-value="emit('update:draft', String($event ?? ''))"
      @keydown.enter.prevent="emit('saveName')"
      @keydown.esc.prevent="emit('cancelName')"
    />
    <div class="resource-card__meta">
      <StatusBadge v-if="course" :label="course.title" :tone="courseTone" />
      <span>{{ formatBytes(resource.size ?? 0) }}</span>
      <span>{{ relativeDate }}</span>
    </div>
    <div class="resource-card__actions" aria-label="PDF actions">
      <AppButton variant="secondary" @click="emit('open')"
        ><Eye :size="15" aria-hidden="true" /> View</AppButton
      >
      <a
        class="resource-card__action-link"
        :href="resource.url"
        :download="resource.name"
        :aria-label="`Download ${resource.name}`"
        ><Download :size="16" aria-hidden="true"
      /></a>
      <AppButton variant="ghost" @click="emit('rename')">Rename</AppButton>
      <AppButton variant="ghost" icon-only aria-label="Delete PDF" @click="emit('delete')"
        ><Trash2 :size="16" aria-hidden="true"
      /></AppButton>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Download, Eye, Star, Trash2 } from '@lucide/vue'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import type { Course, Resource } from '@/services/localData'

const props = defineProps<{
  resource: Resource
  course?: Course
  selected: boolean
  query: string
  selectionMode?: boolean
  editing?: boolean
  draft?: string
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
const initials = computed(
  () =>
    props.resource.name
      .replace(/\.pdf$/i, '')
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] ?? '')
      .join('')
      .toLocaleUpperCase() || 'PDF',
)
const courseTone = computed(() => {
  const tones: Record<string, 'accent' | 'info' | 'success' | 'warning' | 'danger' | 'neutral'> = {
    info: 'info',
    success: 'success',
    warning: 'warning',
    danger: 'danger',
    neutral: 'neutral',
  }
  return tones[props.course?.color ?? ''] ?? 'accent'
})
const segments = computed(() => {
  const name = props.resource.name
  const query = props.query.trim()
  if (!query) return [{ text: name, match: false }]
  const index = name.toLocaleLowerCase().indexOf(query.toLocaleLowerCase())
  if (index < 0) return [{ text: name, match: false }]
  return [
    { text: name.slice(0, index), match: false },
    { text: name.slice(index, index + query.length), match: true },
    { text: name.slice(index + query.length), match: false },
  ].filter((segment) => segment.text)
})
const relativeDate = computed(() => {
  const date = Date.parse(props.resource.uploadedAt ?? '')
  if (!Number.isFinite(date)) return 'Uploaded recently'
  const days = Math.max(0, Math.floor((Date.now() - date) / 86_400_000))
  if (days === 0) return 'Uploaded today'
  if (days === 1) return 'Uploaded yesterday'
  if (days < 30) return `Uploaded ${days} days ago`
  return `Uploaded ${new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
})

function formatBytes(bytes: number) {
  return bytes < 1024 ** 2
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / 1024 ** 2).toFixed(1)} MB`
}
</script>

<style scoped>
.resource-card {
  position: relative;
  display: grid;
  min-width: 0;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  transition:
    transform var(--duration-fast) ease,
    box-shadow var(--duration-fast) ease;
}
.resource-card:hover,
.resource-card:focus-within {
  transform: translateY(-2px);
  box-shadow: var(--shadow-popover);
}
.resource-card--selected {
  border-color: var(--color-accent);
}
.resource-card__select {
  position: absolute;
  top: var(--space-3);
  left: var(--space-3);
  accent-color: var(--color-accent);
}
.resource-card__star {
  position: absolute;
  z-index: 1;
  top: var(--space-2);
  right: var(--space-2);
  display: grid;
  width: 2.5rem;
  height: 2.5rem;
  place-items: center;
  border: 0;
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  color: var(--color-warning);
  cursor: pointer;
}
.resource-card__star:active {
  animation: star-pop var(--duration-fast) ease-out;
}
.resource-card__open {
  display: grid;
  gap: var(--space-3);
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text);
  text-align: left;
  cursor: pointer;
}
.resource-card__paper {
  display: grid;
  min-height: 9.5rem;
  place-items: center;
  align-content: center;
  gap: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: linear-gradient(135deg, var(--color-accent-soft), var(--color-surface));
  color: var(--color-accent);
}
.resource-card__paper span {
  font-size: 2rem;
  font-weight: 750;
}
.resource-card__paper small {
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-control);
  background: var(--color-danger);
  color: white;
  font-weight: 700;
}
.resource-card__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.resource-card__name mark {
  border-radius: var(--radius-control);
  background: var(--color-warning-soft);
  color: var(--color-text);
}
.resource-card__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-muted);
  font-size: var(--text-small);
}
.resource-card__actions {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: var(--space-1);
  border-top: 1px solid var(--color-border);
  padding-top: var(--space-2);
}
.resource-card__actions > :first-child {
  flex: 0 0 auto;
}
.resource-card__actions :deep(.ui-button) {
  min-width: 2.5rem;
  padding-inline: var(--space-2);
}
.resource-card__action-link {
  display: grid;
  width: 2.5rem;
  height: 2.5rem;
  place-items: center;
  border-radius: var(--radius-control);
  color: var(--color-text-secondary);
}
.resource-card__action-link:hover {
  background: var(--color-surface-hover);
}
.course-paper--info {
  background: linear-gradient(135deg, var(--color-info-soft), var(--color-surface));
  color: var(--color-info);
}
.course-paper--success {
  background: linear-gradient(135deg, var(--color-success-soft), var(--color-surface));
  color: var(--color-success);
}
.course-paper--warning,
.course-paper--warm {
  background: linear-gradient(135deg, var(--color-warning-soft), var(--color-surface));
  color: var(--color-warning);
}
.course-paper--danger {
  background: linear-gradient(135deg, var(--color-danger-soft), var(--color-surface));
  color: var(--color-danger);
}
@keyframes star-pop {
  50% {
    transform: scale(1.25);
  }
}
@media (prefers-reduced-motion: reduce) {
  .resource-card,
  .resource-card__actions {
    transition: none;
  }
  .resource-card:hover,
  .resource-card:focus-within {
    transform: none;
  }
  .resource-card__star:active {
    animation: none;
  }
}
@media (pointer: coarse) {
  .resource-card__action-link {
    width: 2.75rem;
    height: 2.75rem;
  }
}
</style>
