<template>
  <div class="tour-dashboard-demo">
    <header class="tour-demo-heading">
      <div>
        <small>MONDAY, NOVEMBER 30</small>
        <h3>Good morning, Alex</h3>
      </div>
      <button
        class="tour-edit-toggle"
        type="button"
        :aria-pressed="editing"
        @click="editing = !editing"
      >
        <Grip :size="14" aria-hidden="true" /> {{ editing ? 'Done' : 'Edit layout' }}
      </button>
    </header>
    <p class="tour-demo-instructions">
      {{
        editing
          ? 'Drag a handle to move a card. On narrow screens, tap one to cycle.'
          : 'Your day, in one glance.'
      }}
    </p>
    <div ref="gridElement" class="tour-mini-grid" :class="{ 'is-editing': editing }">
      <article
        v-for="card in orderedCards"
        :key="card.id"
        class="tour-mini-card"
        :data-demo-card="card.id"
        :style="{ gridColumn: `${card.column} / span 1`, gridRow: `${card.row} / span 1` }"
      >
        <button
          v-if="editing"
          class="tour-mini-card__handle"
          type="button"
          :aria-label="`Move ${card.label} card`"
          @pointerdown="startDrag(card.id, $event)"
          @pointermove="moveDrag"
          @pointerup="finishDrag"
          @pointercancel="finishDrag"
          @click="cycleOnSmall(card.id)"
        >
          <Grip :size="13" aria-hidden="true" />
        </button>
        <template v-if="card.id === 'focus'">
          <span class="tour-mini-eyebrow"><Sparkles :size="13" /> Up next</span>
          <strong>Research essay</strong>
          <small>Cell Biology · due tomorrow</small>
        </template>
        <template v-else-if="card.id === 'tasks'">
          <span class="tour-mini-eyebrow"><ListChecks :size="13" /> Tasks</span>
          <div class="tour-demo-ring" role="img" aria-label="Two of three tasks done">
            <span>2/3</span>
          </div>
        </template>
        <template v-else-if="card.id === 'study'">
          <span class="tour-mini-eyebrow"
            ><ChartNoAxesColumnIncreasing :size="13" /> Study time</span
          >
          <div class="tour-demo-bars" role="img" aria-label="Weekly study time bar chart">
            <i v-for="height in barHeights" :key="height" :style="{ height: `${height}%` }" />
          </div>
          <small>3h 25m this week</small>
        </template>
        <template v-else>
          <span class="tour-mini-eyebrow"><Timer :size="13" /> Focus timer</span>
          <strong class="tour-demo-clock">{{ formattedTime }}</strong>
          <button class="tour-demo-play" type="button" @click="toggleTimer">
            <component :is="running ? Pause : Play" :size="13" aria-hidden="true" />
            {{ running ? 'Pause' : 'Start 20 sec demo' }}
          </button>
        </template>
      </article>
    </div>
    <p class="visually-hidden" aria-live="polite">{{ announcement }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import {
  ChartNoAxesColumnIncreasing,
  Grip,
  ListChecks,
  Pause,
  Play,
  Sparkles,
  Timer,
} from '@lucide/vue'

type DemoCardId = 'focus' | 'tasks' | 'study' | 'timer'
const labels: Record<DemoCardId, string> = {
  focus: 'Up next',
  tasks: 'Tasks',
  study: 'Study stats',
  timer: 'Focus timer',
}
const order = ref<DemoCardId[]>(['focus', 'tasks', 'study', 'timer'])
const gridElement = ref<HTMLElement | null>(null)
const editing = ref(false)
const draggingId = ref<DemoCardId | null>(null)
const targetId = ref<DemoCardId | null>(null)
const running = ref(false)
const remaining = ref(20)
const announcement = ref('')
const barHeights = [32, 58, 42, 84, 66, 39, 51]
let timerInterval: number | undefined
let draggedHandle: HTMLElement | null = null
let pointerId: number | undefined
let suppressClick = false
const smallScreen = () => window.matchMedia('(max-width: 640px), (pointer: coarse)').matches
const orderedCards = computed(() =>
  order.value.map((id, index) => ({
    id,
    label: labels[id],
    column: (index % 3) + 1,
    row: Math.floor(index / 3) + 1,
  })),
)
const formattedTime = computed(() => `00:${String(remaining.value).padStart(2, '0')}`)

function startDrag(id: DemoCardId, event: PointerEvent) {
  if (!editing.value || smallScreen() || event.button !== 0) return
  draggedHandle = event.currentTarget as HTMLElement
  pointerId = event.pointerId
  draggingId.value = id
  suppressClick = false
  try {
    draggedHandle.setPointerCapture(event.pointerId)
  } catch {
    draggingId.value = null
    pointerId = undefined
    return
  }
}
function moveDrag(event: PointerEvent) {
  if (!draggingId.value || event.pointerId !== pointerId || !gridElement.value) return
  const target = document
    .elementFromPoint(event.clientX, event.clientY)
    ?.closest<HTMLElement>('[data-demo-card]')
  targetId.value = (target?.dataset.demoCard as DemoCardId | undefined) ?? null
  suppressClick = true
}
function finishDrag(event: PointerEvent) {
  if (!draggingId.value || event.pointerId !== pointerId) return
  const source = draggingId.value
  const destination = targetId.value
  if (destination && destination !== source) {
    const next = [...order.value]
    next.splice(next.indexOf(source), 1)
    next.splice(next.indexOf(destination), 0, source)
    order.value = next
    announcement.value = `${labels[source]} card moved before ${labels[destination]}.`
  }
  if (draggedHandle?.hasPointerCapture(pointerId)) draggedHandle.releasePointerCapture(pointerId)
  draggedHandle = null
  pointerId = undefined
  draggingId.value = null
  targetId.value = null
}
function cycleOnSmall(id: DemoCardId) {
  if (!editing.value || !smallScreen() || suppressClick) {
    suppressClick = false
    return
  }
  const next = [...order.value]
  next.splice(next.indexOf(id), 1)
  next.push(id)
  order.value = next
  announcement.value = `${labels[id]} card moved to the end of the demo grid.`
}
function toggleTimer() {
  if (running.value) {
    running.value = false
    if (timerInterval !== undefined) window.clearInterval(timerInterval)
    timerInterval = undefined
    return
  }
  if (remaining.value === 0) remaining.value = 20
  running.value = true
  timerInterval = window.setInterval(() => {
    remaining.value = Math.max(0, remaining.value - 1)
    if (remaining.value === 0) {
      running.value = false
      if (timerInterval !== undefined) window.clearInterval(timerInterval)
      timerInterval = undefined
      announcement.value = 'Demo focus timer complete.'
    }
  }, 1000)
}
onBeforeUnmount(() => {
  if (timerInterval !== undefined) window.clearInterval(timerInterval)
})
</script>
