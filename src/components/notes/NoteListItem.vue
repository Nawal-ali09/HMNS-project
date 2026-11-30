<template>
  <li class="note-list-item" :class="{ 'is-selected': selected }">
    <button
      class="note-list-item__select"
      type="button"
      :aria-current="selected ? 'true' : undefined"
      :aria-label="`Open note: ${note.title || 'Untitled note'}`"
      @click="$emit('select', note)"
    >
      <span class="note-list-item__heading">
        <strong>
          <span
            v-for="(part, index) in titleParts"
            :key="`title-${index}`"
            :class="{ 'note-search-match': part.match }"
            >{{ part.text }}</span
          >
        </strong>
        <Pin v-if="note.pinned" :size="14" aria-hidden="true" />
      </span>
      <span class="note-list-item__preview">
        <span class="note-list-item__content">
          <span
            v-for="(part, index) in contentParts"
            :key="`content-${index}`"
            :class="{ 'note-search-match': part.match }"
            >{{ part.text }}</span
          >
        </span>
      </span>
      <span class="note-list-item__meta">
        <span v-if="course" class="note-course-badge" :title="course.title">
          <CourseIcon :emoji="course.emoji" :size="14" />
          {{ course.title }}
        </span>
        <span>{{ relativeTime(note.updatedAt || note.createdAt) }}</span>
      </span>
    </button>
    <div
      class="note-list-item__actions"
      role="group"
      :aria-label="`${note.title || 'Note'} actions`"
    >
      <AppButton
        variant="ghost"
        icon-only
        :aria-label="note.pinned ? `Unpin ${note.title}` : `Pin ${note.title}`"
        :aria-pressed="Boolean(note.pinned)"
        @click="$emit('toggle-pin', note)"
      >
        <Pin :size="15" aria-hidden="true" />
      </AppButton>
      <AppButton
        variant="ghost"
        icon-only
        :aria-label="`Delete ${note.title || 'note'}`"
        @click="$emit('delete', note)"
      >
        <Trash2 :size="15" aria-hidden="true" />
      </AppButton>
    </div>
  </li>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Pin, Trash2 } from '@lucide/vue'
import CourseIcon from '@/components/courses/CourseIcon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import type { Course, Note } from '@/services/localData'

interface TextPart {
  text: string
  match: boolean
}

defineEmits<{
  select: [note: Note]
  'toggle-pin': [note: Note]
  delete: [note: Note]
}>()

const props = defineProps<{
  note: Note
  course: Course | null
  selected: boolean
  searchQuery: string
}>()

const titleParts = computed(() => splitForHighlight(props.note.title, props.searchQuery))
const contentParts = computed(() =>
  splitForHighlight(props.note.content.slice(0, 180), props.searchQuery),
)

function splitForHighlight(value: string, search: string): TextPart[] {
  const query = search.trim()
  if (!query) return [{ text: value, match: false }]
  const lowerValue = value.toLocaleLowerCase()
  const lowerQuery = query.toLocaleLowerCase()
  const parts: TextPart[] = []
  let start = 0
  let matchAt = lowerValue.indexOf(lowerQuery)
  while (matchAt !== -1) {
    if (matchAt > start) parts.push({ text: value.slice(start, matchAt), match: false })
    parts.push({ text: value.slice(matchAt, matchAt + query.length), match: true })
    start = matchAt + query.length
    matchAt = lowerValue.indexOf(lowerQuery, start)
  }
  if (start < value.length) parts.push({ text: value.slice(start), match: false })
  return parts.length ? parts : [{ text: value, match: false }]
}

function relativeTime(value?: string) {
  const time = value ? Date.parse(value) : Number.NaN
  if (!Number.isFinite(time)) return 'Edited just now'
  const minutes = Math.max(0, Math.floor((Date.now() - time) / 60_000))
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
</script>
