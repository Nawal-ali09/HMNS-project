<template>
  <section class="course-workspace" :style="parallaxStyle" aria-label="Selected course workspace">
    <div class="course-workspace__toolbar">
      <AppButton
        class="course-workspace__back"
        variant="secondary"
        aria-label="Back to course list"
        @click="$emit('back')"
      >
        <ArrowLeft :size="16" aria-hidden="true" />
        Courses
      </AppButton>
      <div class="course-workspace__actions" role="group" :aria-label="`${course.title} actions`">
        <AppButton variant="secondary" @click="$emit('edit')">
          <Pencil :size="15" aria-hidden="true" />
          Edit
        </AppButton>
        <AppButton
          variant="secondary"
          @click="$emit('status', course.status === 'completed' ? 'active' : 'completed')"
        >
          {{ course.status === 'completed' ? 'Reopen' : 'Mark complete' }}
        </AppButton>
        <AppButton
          variant="secondary"
          @click="$emit('status', course.status === 'archived' ? 'active' : 'archived')"
        >
          {{ course.status === 'archived' ? 'Unarchive' : 'Archive' }}
        </AppButton>
        <AppButton variant="danger" @click="$emit('delete')">
          <Trash2 :size="15" aria-hidden="true" />
          Delete
        </AppButton>
      </div>
    </div>

    <div class="course-workspace__scroll">
      <CourseBanner :course="course" />
      <div class="course-workspace__tabs">
        <div
          class="course-tablist"
          role="tablist"
          aria-label="Course workspace sections"
          @keydown="handleTabKeydown"
        >
          <button
            v-for="(tab, index) in tabs"
            :id="`course-tab-${course.id}-${tab.id}`"
            :key="tab.id"
            :ref="(element) => setTabRef(element, index)"
            type="button"
            role="tab"
            :aria-selected="activeTab === tab.id"
            :aria-controls="`course-panel-${course.id}`"
            :tabindex="activeTab === tab.id ? 0 : -1"
            @click="selectTab(tab.id)"
          >
            {{ tab.label }}
          </button>
        </div>
        <div
          :id="`course-panel-${course.id}`"
          class="course-tabpanel"
          role="tabpanel"
          :aria-labelledby="`course-tab-${course.id}-${activeTab}`"
          tabindex="0"
        >
          <CourseOverviewTab
            v-if="activeTab === 'overview'"
            :course="course"
            :assignments="assignments"
            :notes="notes"
            :resources="resources"
            :events="events"
          />
          <CourseAssignmentsTab
            v-else-if="activeTab === 'assignments'"
            :course="course"
            :assignments="assignments"
            @changed="$emit('changed')"
          />
          <CourseNotesTab v-else-if="activeTab === 'notes'" :course="course" :notes="notes" />
          <CourseResourcesTab
            v-else-if="activeTab === 'resources'"
            :course="course"
            :resources="resources"
            @changed="$emit('changed')"
          />
          <CourseWeekTab
            v-else
            :course="course"
            :events="events"
            @update:meetings="$emit('update:meetings', $event)"
            @changed="$emit('changed')"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  watch,
  type ComponentPublicInstance,
} from 'vue'
import { ArrowLeft, Pencil, Trash2 } from '@lucide/vue'
import AppButton from '@/components/ui/AppButton.vue'
import CourseAssignmentsTab from '@/components/courses/CourseAssignmentsTab.vue'
import CourseBanner from '@/components/courses/CourseBanner.vue'
import CourseNotesTab from '@/components/courses/CourseNotesTab.vue'
import CourseOverviewTab from '@/components/courses/CourseOverviewTab.vue'
import CourseResourcesTab from '@/components/courses/CourseResourcesTab.vue'
import CourseWeekTab from '@/components/courses/CourseWeekTab.vue'
import type {
  Assignment,
  CalendarEvent,
  Course,
  CourseMeeting,
  CourseStatus,
  Note,
  Resource,
} from '@/services/localData'

type TabId = 'overview' | 'assignments' | 'notes' | 'resources' | 'week'

const props = defineProps<{
  course: Course
  assignments: Assignment[]
  notes: Note[]
  resources: Resource[]
  events: CalendarEvent[]
}>()
defineEmits<{
  back: []
  edit: []
  delete: []
  status: [status: CourseStatus]
  changed: []
  'update:meetings': [meetings: CourseMeeting[]]
}>()

const tabs: { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'assignments', label: 'Assignments' },
  { id: 'notes', label: 'Notes' },
  { id: 'resources', label: 'Resources' },
  { id: 'week', label: 'Week' },
]
const activeTab = ref<TabId>('overview')
const tabButtons = ref<(HTMLButtonElement | null)[]>([])
const storageKey = () => `hmns:course-hub:last-tab:${props.course.id}`
const scrollOffset = ref(0)
const parallaxStyle = computed(() => ({
  '--course-banner-parallax': `${Math.min(scrollOffset.value * 0.045, 18)}px`,
}))

function restoreTab() {
  const saved = sessionStorage.getItem(storageKey())
  activeTab.value = tabs.some((tab) => tab.id === saved) ? (saved as TabId) : 'overview'
}

function selectTab(tab: TabId) {
  activeTab.value = tab
  sessionStorage.setItem(storageKey(), tab)
}

function setTabRef(element: Element | ComponentPublicInstance | null, index: number) {
  tabButtons.value[index] = element instanceof HTMLButtonElement ? element : null
}

function updateScrollOffset() {
  scrollOffset.value = window.scrollY
}

async function handleTabKeydown(event: KeyboardEvent) {
  const currentIndex = tabs.findIndex((tab) => tab.id === activeTab.value)
  let nextIndex: number | null = null
  if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length
  else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
  else if (event.key === 'Home') nextIndex = 0
  else if (event.key === 'End') nextIndex = tabs.length - 1
  if (nextIndex === null) return
  event.preventDefault()
  selectTab(tabs[nextIndex].id)
  await nextTick()
  tabButtons.value[nextIndex]?.focus()
}

watch(
  () => props.course.id,
  () => restoreTab(),
)
onMounted(() => {
  restoreTab()
  window.addEventListener('scroll', updateScrollOffset, { passive: true })
})
onUnmounted(() => window.removeEventListener('scroll', updateScrollOffset))
</script>
