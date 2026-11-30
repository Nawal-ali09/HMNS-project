<template>
  <header class="note-toolbar">
    <CourseSelect
      :model-value="note.courseId ?? null"
      :courses="courses"
      @update:model-value="$emit('update:courseId', $event ?? undefined)"
    />
    <RouterLink
      v-if="linkedCourse"
      class="note-toolbar__course-badge"
      :class="`course-color--${linkedCourse.color || 'accent'}`"
      :to="{ path: '/courses', query: { course: String(linkedCourse.id) } }"
    >
      <CourseIcon :emoji="linkedCourse.emoji" :size="14" />
      {{ linkedCourse.title }}
    </RouterLink>
    <span class="note-save-status" role="status" aria-live="polite">
      <template v-if="saveState === 'saving'">Saving…</template>
      <template v-else-if="saveState === 'saved'">Saved just now</template>
      <template v-else-if="saveState === 'error'">
        {{ errorMessage }}
        <button type="button" @click="$emit('retry')">Retry</button>
      </template>
    </span>
    <div class="note-toolbar__actions" role="group" aria-label="Note actions">
      <AppButton
        variant="ghost"
        icon-only
        :aria-label="note.pinned ? 'Unpin note' : 'Pin note'"
        :aria-pressed="note.pinned"
        @click="$emit('toggle-pin')"
      >
        <Pin :size="17" aria-hidden="true" />
      </AppButton>
      <AppButton
        variant="ghost"
        icon-only
        :aria-label="focusMode ? 'Exit focus mode' : 'Enter focus mode'"
        :aria-pressed="focusMode"
        @click="$emit('toggle-focus')"
      >
        <Minimize2 v-if="focusMode" :size="17" aria-hidden="true" />
        <Maximize2 v-else :size="17" aria-hidden="true" />
      </AppButton>
      <AppButton variant="ghost" icon-only aria-label="Delete note" @click="$emit('delete')">
        <Trash2 :size="17" aria-hidden="true" />
      </AppButton>
      <div ref="menuRoot" class="note-toolbar__overflow">
        <AppButton
          variant="ghost"
          icon-only
          aria-label="More note actions"
          :aria-expanded="menuOpen"
          aria-haspopup="menu"
          @click="menuOpen = !menuOpen"
        >
          <MoreHorizontal :size="18" aria-hidden="true" />
        </AppButton>
        <div v-if="menuOpen" class="note-overflow-menu" role="menu">
          <button type="button" role="menuitem" @click="runAction('copy')">
            <Copy :size="15" aria-hidden="true" />
            Copy note
          </button>
          <button type="button" role="menuitem" @click="runAction('download')">
            <Download :size="15" aria-hidden="true" />
            Download .txt
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Copy, Download, Maximize2, Minimize2, MoreHorizontal, Pin, Trash2 } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import CourseIcon from '@/components/courses/CourseIcon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import CourseSelect from '@/components/notes/CourseSelect.vue'
import type { NoteDraft, NoteSaveState } from '@/composables/useNotes'
import type { Course } from '@/services/localData'

const props = defineProps<{
  note: NoteDraft
  courses: Course[]
  saveState: NoteSaveState
  errorMessage: string
  focusMode: boolean
}>()
const emit = defineEmits<{
  'update:courseId': [courseId: number | undefined]
  'toggle-pin': []
  'toggle-focus': []
  delete: []
  retry: []
  copy: []
  download: []
}>()

const menuOpen = ref(false)
const menuRoot = ref<HTMLElement | null>(null)
const linkedCourse = computed(
  () => props.courses.find((course) => course.id === props.note.courseId) ?? null,
)

function runAction(action: 'copy' | 'download') {
  menuOpen.value = false
  if (action === 'copy') emit('copy')
  else emit('download')
}

function closeMenu(event: PointerEvent) {
  if (event.target instanceof Node && !menuRoot.value?.contains(event.target)) {
    menuOpen.value = false
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') menuOpen.value = false
}

onMounted(() => {
  document.addEventListener('pointerdown', closeMenu)
  document.addEventListener('keydown', handleKeydown)
})
onUnmounted(() => {
  document.removeEventListener('pointerdown', closeMenu)
  document.removeEventListener('keydown', handleKeydown)
})
</script>
