<template>
  <AppShell>
    <main class="dashboard-page" aria-label="Today dashboard">
      <Transition name="dashboard-sample-toast">
        <div
          v-if="sampleToastMessage"
          class="dashboard-sample-toast"
          role="status"
          aria-live="polite"
        >
          {{ sampleToastMessage }}
        </div>
      </Transition>
      <div class="dashboard-page__layout-controls">
        <EditLayoutBar
          :editing="grid.editing"
          :breakpoint="grid.breakpoint"
          :hidden-cards="grid.hiddenCards"
          :can-undo="grid.canUndo"
          :can-redo="grid.canRedo"
          :error="grid.error"
          :toast="grid.toast"
          @toggle-editing="grid.setEditing"
          @reset="grid.resetLayout"
          @undo="grid.undo"
          @redo="grid.redo"
          @restore="grid.showCard"
          @dismiss-toast="grid.toast = ''"
        />
        <CustomizePopover :cards="grid.layout" :error="grid.error" @visibility="grid.setHidden" />
      </div>

      <div
        :ref="grid.setGridElement"
        class="dashboard-grid"
        :class="{ 'is-editing': grid.editing, 'is-reduced-motion': reducedMotion }"
        :style="{ '--grid-columns': grid.columns }"
      >
        <GridCard
          v-for="card in renderedCards"
          :key="card.id"
          :item="card"
          :label="GRID_CARD_LABELS[card.id]"
          :editing="grid.editing"
          :breakpoint="grid.breakpoint"
          :dragging="grid.pointerDrag?.id === card.id"
          :resizing="grid.pointerDrag?.mode === 'resize' && grid.pointerDrag?.id === card.id"
          :previewing="isPreviewing(card.id)"
          :tabindex="grid.rovingId === card.id ? 0 : -1"
          :card-style="cardStyle(card)"
          @pointer-start="grid.startPointerDrag"
          @pointer-move="grid.pointerMove"
          @pointer-up="grid.pointerUp"
          @pointer-cancel="grid.cancelPointerDrag"
          @handle-key="grid.handleKey"
          @focus-handle="grid.rovingId = $event"
          @hide="grid.hideCard"
          @preset="grid.applyPreset"
          @move-mobile="grid.moveMobileCard"
          @resize="handleCardResize"
        >
          <DashboardHero
            v-if="card.id === 'hero'"
            :name="dashboard.displayName"
            :date="dashboard.now"
            :summary="dashboard.summarySentence"
          />
          <GetStartedCard
            v-else-if="card.id === 'get-started'"
            :courses="dashboard.courses.length"
            :assignments="dashboard.assignments.length"
            :notes="dashboard.notes.length"
            :sessions="dashboard.sessions.length"
            @load-sample-data="loadSamples"
          />
          <template v-else-if="card.id === 'focus'">
            <DashboardSectionError
              v-if="dashboard.errors.assignments || dashboard.errors.timeline"
              title="Up next is unavailable"
              :message="dashboard.errors.assignments || dashboard.errors.timeline || ''"
              @retry="
                dashboard.retryCard(dashboard.errors.assignments ? 'assignments' : 'timeline')
              "
            />
            <FocusCard v-else :item="dashboard.focusItem" />
          </template>
          <template v-else-if="card.id === 'timeline'">
            <DashboardSectionError
              v-if="dashboard.errors.timeline"
              title="Today's timeline is unavailable"
              :message="dashboard.errors.timeline"
              @retry="dashboard.retryCard('timeline')"
            />
            <TodayTimeline v-else :items="dashboard.todayScheduleItems" :now="dashboard.now" />
          </template>
          <TasksCard
            v-else-if="card.id === 'tasks'"
            :tasks="dashboard.tasks"
            :error="dashboard.errors.tasks"
            @add="dashboard.addTask"
            @toggle="dashboard.toggleTask"
            @delete="dashboard.deleteTask"
            @reorder="dashboard.reorderTasks"
            @retry="dashboard.retryCard('tasks')"
          />
          <template v-else-if="card.id === 'assignments'">
            <DashboardSectionError
              v-if="dashboard.errors.assignments"
              title="Upcoming assignments are unavailable"
              :message="dashboard.errors.assignments"
              @retry="dashboard.retryCard('assignments')"
            />
            <UpcomingAssignments v-else :assignments="dashboard.pendingAssignments" />
          </template>
          <template v-else-if="card.id === 'study'">
            <DashboardSectionError
              v-if="dashboard.errors.study"
              title="Study data is unavailable"
              :message="dashboard.errors.study"
              @retry="dashboard.retryCard('study')"
            />
            <StudyCard
              v-else
              id="study"
              :courses="dashboard.activeCourses"
              :weekly-study="dashboard.weeklyStudy"
              :weekly-minutes="dashboard.weeklyMinutes"
              :streak="dashboard.studyStreak"
              :today="dashboard.now"
              @complete="dashboard.refreshSessions"
            />
          </template>
          <template v-else-if="card.id === 'week'">
            <DashboardSectionError
              v-if="dashboard.errors.week"
              title="Week overview is unavailable"
              :message="dashboard.errors.week"
              @retry="dashboard.retryCard('week')"
            />
            <WeekStrip
              v-else
              :days="dashboard.weekDays"
              :items="dashboard.weekItems"
              :today="dashboard.now"
            />
          </template>
          <template v-else-if="card.id === 'courses'">
            <DashboardSectionError
              v-if="dashboard.errors.courses"
              title="Courses are unavailable"
              :message="dashboard.errors.courses"
              @retry="dashboard.retryCard('courses')"
            />
            <CoursesCard v-else :courses="dashboard.activeCourses" />
          </template>
          <template v-else-if="card.id === 'notes'">
            <DashboardSectionError
              v-if="dashboard.errors.notes"
              title="Recent notes are unavailable"
              :message="dashboard.errors.notes"
              @retry="dashboard.retryCard('notes')"
            />
            <RecentNotes v-else :notes="dashboard.recentNotes" :courses="dashboard.courses" />
          </template>
          <template v-else-if="card.id === 'resources'">
            <DashboardSectionError
              v-if="dashboard.errors.resources"
              title="Recent resources are unavailable"
              :message="dashboard.errors.resources"
              @retry="dashboard.retryCard('resources')"
            />
            <RecentResources
              v-else
              :resources="dashboard.recentResources"
              :courses="dashboard.courses"
            />
          </template>
        </GridCard>
        <div
          v-if="grid.pointerDrag"
          class="dashboard-grid__placeholder"
          aria-hidden="true"
          :style="grid.placeholderStyle()"
        />
        <div
          v-if="grid.ghost"
          class="dashboard-grid__ghost"
          aria-hidden="true"
          :style="grid.ghostStyle()"
        >
          {{ GRID_CARD_LABELS[grid.ghost.id] }} · {{ previewItem(grid.ghost.id)?.w }} x
          {{ previewItem(grid.ghost.id)?.h }}
        </div>
      </div>
      <p class="visually-hidden" aria-live="polite">{{ grid.announcement }}</p>
      <p class="visually-hidden" aria-live="polite">{{ dashboard.summarySentence }}</p>
    </main>
  </AppShell>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppShell from '@/components/AppShell.vue'
import CoursesCard from '@/components/dashboard/CoursesCard.vue'
import CustomizePopover from '@/components/dashboard/CustomizePopover.vue'
import DashboardHero from '@/components/dashboard/DashboardHero.vue'
import DashboardSectionError from '@/components/dashboard/DashboardSectionError.vue'
import EditLayoutBar from '@/components/dashboard/EditLayoutBar.vue'
import FocusCard from '@/components/dashboard/FocusCard.vue'
import GetStartedCard from '@/components/dashboard/GetStartedCard.vue'
import GridCard from '@/components/dashboard/GridCard.vue'
import RecentNotes from '@/components/dashboard/RecentNotes.vue'
import RecentResources from '@/components/dashboard/RecentResources.vue'
import StudyCard from '@/components/dashboard/StudyCard.vue'
import TasksCard from '@/components/dashboard/TasksCard.vue'
import TodayTimeline from '@/components/dashboard/TodayTimeline.vue'
import UpcomingAssignments from '@/components/dashboard/UpcomingAssignments.vue'
import WeekStrip from '@/components/dashboard/WeekStrip.vue'
import { useDashboard } from '@/composables/useDashboard'
import {
  GRID_CARD_LABELS,
  compactDashboardGrid,
  useDashboardGrid,
  type DashboardGridCardId,
  type DashboardGridItem,
} from '@/composables/useDashboardGrid'
import { useFocusTimer } from '@/composables/useFocusTimer'
import { loadSampleData } from '@/services/sampleLoader'
import '@/styles/dashboard.css'

const route = useRoute()
const dashboard = reactive(useDashboard())
const grid = reactive(useDashboardGrid())
const timer = useFocusTimer()
const sampleToastMessage = ref('')
let sampleToastTimer: ReturnType<typeof setTimeout> | undefined
const reducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const renderedCards = computed(() => {
  const source = grid.previewLayout ?? grid.layout
  const cards = source.filter(
    (item) =>
      !item.hidden &&
      (item.id !== 'get-started' || dashboard.firstRun) &&
      (!dashboard.firstRun || ['hero', 'get-started', 'tasks', 'study'].includes(item.id)),
  )
  const layout = dashboard.firstRun
    ? compactDashboardGrid(
        cards.map((item) => (item.id === 'get-started' ? { ...item, y: 2 } : item)),
        grid.breakpoint,
      )
    : cards
  return grid.breakpoint === 'mobile'
    ? [...layout].sort((a, b) => a.y - b.y || a.x - b.x)
    : layout
})

watch(
  renderedCards,
  (cards) =>
    grid.setActiveCardIds([...cards].sort((a, b) => a.y - b.y || a.x - b.x).map((card) => card.id)),
  { immediate: true, flush: 'sync' },
)

function baseCard(id: DashboardGridCardId) {
  return grid.layout.find((item) => item.id === id)
}
function cardStyle(item: DashboardGridItem) {
  const base = baseCard(item.id)
  if (grid.previewLayout && base) return grid.cardStyle(base)
  return grid.cardStyle(item)
}
function isPreviewing(id: DashboardGridCardId) {
  const current = grid.layout.find((item) => item.id === id)
  const preview = grid.previewLayout?.find((item) => item.id === id)
  return Boolean(current && preview && (current.x !== preview.x || current.y !== preview.y))
}
function previewItem(id: DashboardGridCardId) {
  return grid.previewLayout?.find((item) => item.id === id)
}
function handleCardResize(id: DashboardGridCardId, width: number, height: number) {
  window.dispatchEvent(new CustomEvent('dashboard-card-resize', { detail: { id, width, height } }))
}

function loadSamples() {
  try {
    const result = loadSampleData()
    sampleToastMessage.value = result.message
    dashboard.refreshAll()
  } catch (error) {
    sampleToastMessage.value =
      error instanceof Error ? error.message : 'Could not load sample data.'
  }
  if (sampleToastTimer !== undefined) clearTimeout(sampleToastTimer)
  sampleToastTimer = setTimeout(() => {
    sampleToastMessage.value = ''
  }, 4000)
}

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
  )
}
function handleShortcuts(event: KeyboardEvent) {
  if (event.defaultPrevented || isTyping(event.target)) return
  const key = event.key.toLocaleLowerCase()
  if ((event.ctrlKey || event.metaKey) && key === 'z' && grid.editing) {
    event.preventDefault()
    if (event.shiftKey) void grid.redo()
    else void grid.undo()
    return
  }
  if (key === 'escape' && grid.editing) {
    if (grid.keyboardDrag) grid.cancelKeyboardDrag()
    else grid.setEditing(false)
    return
  }
  if (event.altKey || event.ctrlKey || event.metaKey) return
  if (key === 'n') {
    event.preventDefault()
    document.getElementById('dashboard-task-input')?.focus()
  } else if (key === 't') {
    event.preventDefault()
    timer.toggle()
  } else if (event.key === '/') {
    event.preventDefault()
    document.querySelector<HTMLInputElement>('.app-global-search input')?.focus()
  }
}
async function focusTaskInput() {
  await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
  document.getElementById('dashboard-task-input')?.focus()
}

onMounted(() => {
  dashboard.refreshAll()
  dashboard.startClock()
  window.addEventListener('keydown', handleShortcuts)
  if (route.query.create === '1') void focusTaskInput()
})
onBeforeUnmount(() => {
  dashboard.stopClock()
  window.removeEventListener('keydown', handleShortcuts)
  if (sampleToastTimer !== undefined) clearTimeout(sampleToastTimer)
})
watch(
  () => route.query.create,
  (create) => {
    if (create === '1') void focusTaskInput()
  },
)
</script>

<style scoped>
.dashboard-sample-toast {
  position: fixed;
  z-index: 45;
  top: calc(var(--topbar-height) + var(--space-4));
  right: var(--space-4);
  max-width: min(28rem, calc(100vw - var(--space-8)));
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-accent-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-popover);
  font-size: var(--text-small);
}

.dashboard-sample-toast-enter-active,
.dashboard-sample-toast-leave-active {
  transition:
    opacity var(--duration-fast) ease,
    transform var(--duration-fast) ease;
}

.dashboard-sample-toast-enter-from,
.dashboard-sample-toast-leave-to {
  opacity: 0;
  transform: translateY(-0.4rem);
}

@media (prefers-reduced-motion: reduce) {
  .dashboard-sample-toast-enter-active,
  .dashboard-sample-toast-leave-active {
    transition: none;
  }
}

@media (max-width: 63.99rem) {
  .dashboard-sample-toast {
    top: calc(var(--topbar-height) + env(safe-area-inset-top) + var(--space-3));
    right: var(--space-3);
    left: var(--space-3);
    max-width: none;
  }
}
</style>
