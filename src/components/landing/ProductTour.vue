<template>
  <section id="tour" ref="sectionElement" class="landing-section landing-tour-section">
    <div class="landing-container">
      <header class="landing-section-heading landing-reveal">
        <span class="landing-eyebrow">Take a quick look around</span>
        <h2>Small demos. A clearer semester.</h2>
        <p>Explore the parts of HMNS in a safe preview. Every demo uses sample data only.</p>
      </header>
      <div class="landing-tour" :class="{ 'is-ready': ready }">
        <div class="landing-tour__tabs" role="tablist" aria-label="Product tour pages">
          <button
            v-for="(tab, index) in tabs"
            :key="tab.id"
            :id="`tour-tab-${tab.id}`"
            type="button"
            role="tab"
            :aria-selected="activeTab === tab.id"
            :aria-controls="`tour-panel-${tab.id}`"
            :tabindex="activeTab === tab.id ? 0 : -1"
            @click="selectTab(tab.id)"
            @keydown="handleTabKeydown($event, index)"
          >
            <component :is="tab.icon" :size="16" aria-hidden="true" />
            <span>{{ tab.label }}</span>
          </button>
        </div>
        <div
          :id="`tour-panel-${activeTab}`"
          class="landing-tour__panel"
          role="tabpanel"
          :aria-labelledby="`tour-tab-${activeTab}`"
          tabindex="0"
        >
          <BrowserFrame :title="`HMNS / ${activeLabel}`" :label="`${activeLabel} product demo`">
            <component :is="activeDemo" v-if="ready" :key="activeTab" />
            <div v-else class="landing-tour__loading" aria-live="polite">
              <span class="landing-tour__loading-mark">H</span>
              <strong>Preparing the interactive preview…</strong>
            </div>
          </BrowserFrame>
          <div class="landing-tour__caption">
            <p>{{ activeCaption }}</p>
            <AppButton variant="primary" @click="goToApp">
              {{ signedIn ? 'Open dashboard' : 'Try it for real' }}
              <ArrowRight :size="16" aria-hidden="true" />
            </AppButton>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ClipboardList,
  FileText,
  FolderOpen,
  LayoutDashboard,
} from '@lucide/vue'
import AppButton from '@/components/ui/AppButton.vue'
import BrowserFrame from '@/components/landing/BrowserFrame.vue'

const props = defineProps<{ signedIn: boolean }>()
type TourTabId = 'dashboard' | 'courses' | 'assignments' | 'schedule' | 'notes' | 'resources'
const tabs: { id: TourTabId; label: string; icon: object; caption: string }[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    caption: 'Start with what matters today, then make the next move.',
  },
  {
    id: 'courses',
    label: 'Courses',
    icon: BookOpen,
    caption: 'Keep course details, related work, notes, files, and meetings together.',
  },
  {
    id: 'assignments',
    label: 'Assignments',
    icon: ClipboardList,
    caption: 'Move each deadline through pending, submitted, and graded.',
  },
  {
    id: 'schedule',
    label: 'Schedule',
    icon: CalendarDays,
    caption: 'See classes, personal events, and deadlines in the same week.',
  },
  {
    id: 'notes',
    label: 'Notes',
    icon: FileText,
    caption: 'Write quick notes and keep them connected to a course.',
  },
  {
    id: 'resources',
    label: 'Resources',
    icon: FolderOpen,
    caption: 'Find your PDFs, open a preview, and keep study files close.',
  },
]
const demos = {
  dashboard: defineAsyncComponent(() => import('@/components/landing/tour/DashboardDemo.vue')),
  courses: defineAsyncComponent(() => import('@/components/landing/tour/CoursesDemo.vue')),
  assignments: defineAsyncComponent(() => import('@/components/landing/tour/AssignmentsDemo.vue')),
  schedule: defineAsyncComponent(() => import('@/components/landing/tour/ScheduleDemo.vue')),
  notes: defineAsyncComponent(() => import('@/components/landing/tour/NotesDemo.vue')),
  resources: defineAsyncComponent(() => import('@/components/landing/tour/ResourcesDemo.vue')),
}

const router = useRouter()
const sectionElement = ref<HTMLElement | null>(null)
const activeTab = ref<TourTabId>('dashboard')
const ready = ref(false)
const activeLabel = computed(
  () => tabs.find((tab) => tab.id === activeTab.value)?.label ?? 'Dashboard',
)
const activeCaption = computed(() => tabs.find((tab) => tab.id === activeTab.value)?.caption ?? '')
const activeDemo = computed(() => demos[activeTab.value])
let observer: IntersectionObserver | undefined

function selectTab(id: TourTabId) {
  activeTab.value = id
}
function handleTabKeydown(event: KeyboardEvent, index: number) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  const nextIndex =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? tabs.length - 1
        : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
  const tab = tabs[nextIndex]
  selectTab(tab.id)
  document.getElementById(`tour-tab-${tab.id}`)?.focus()
}
function goToApp() {
  void router.push(props.signedIn ? '/dashboard' : '/register')
}

onMounted(() => {
  if (!sectionElement.value || !('IntersectionObserver' in window)) {
    ready.value = true
    return
  }
  observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      ready.value = true
      observer?.disconnect()
    },
    { rootMargin: '160px' },
  )
  observer.observe(sectionElement.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>
