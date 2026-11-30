<template>
  <article
    ref="cardElement"
    class="dashboard-grid-card"
    :class="{
      'is-editing': editing,
      'is-being-dragged': dragging,
      'is-resizing': resizing,
      'is-previewing': previewing,
    }"
    :data-grid-card="item.id"
    :style="cardStyle"
  >
    <div class="dashboard-grid-card__content" :inert="editing">
      <slot />
    </div>
    <div v-if="editing" class="dashboard-grid-card__tools" :aria-label="`${label} layout controls`">
      <button
        class="dashboard-grid-card__handle"
        type="button"
        :aria-label="`Move ${label} card`"
        :aria-pressed="dragging || undefined"
        :tabindex="tabindex"
        data-grid-handle="move"
        :data-card-id="item.id"
        @focus="emit('focus-handle', item.id)"
        @pointerdown="startPointer('move', $event)"
        @pointermove="movePointer"
        @pointerup="finishPointer"
        @pointercancel="cancelPointer"
        @keydown="emit('handle-key', item.id, 'move', $event)"
      >
        <Grip :size="17" aria-hidden="true" />
      </button>
      <div class="dashboard-grid-card__actions">
        <details class="dashboard-grid-card__size">
          <summary aria-label="Choose card size">Size</summary>
          <div
            class="dashboard-grid-card__size-menu"
            role="menu"
            :aria-label="`${label} size options`"
          >
            <button
              v-for="preset in presets"
              :key="preset"
              type="button"
              role="menuitem"
              @click="choosePreset(preset)"
            >
              {{ preset[0].toUpperCase() + preset.slice(1) }}
            </button>
          </div>
        </details>
        <button
          class="dashboard-grid-card__hide"
          type="button"
          :aria-label="`Hide ${label} card`"
          @click="emit('hide', item.id)"
        >
          <EyeOff :size="14" aria-hidden="true" /> Hide
        </button>
        <template v-if="breakpoint === 'mobile'">
          <button
            type="button"
            class="dashboard-grid-card__step"
            :aria-label="`Move ${label} up`"
            @click="emit('move-mobile', item.id, -1)"
          >
            <ChevronUp :size="15" aria-hidden="true" />
          </button>
          <button
            type="button"
            class="dashboard-grid-card__step"
            :aria-label="`Move ${label} down`"
            @click="emit('move-mobile', item.id, 1)"
          >
            <ChevronDown :size="15" aria-hidden="true" />
          </button>
        </template>
      </div>
      <button
        v-if="breakpoint !== 'mobile'"
        class="dashboard-grid-card__resize"
        type="button"
        :aria-label="`Resize ${label} card`"
        :aria-pressed="resizing || undefined"
        data-grid-handle="resize"
        :data-card-id="item.id"
        @focus="emit('focus-handle', item.id)"
        @pointerdown="startPointer('resize', $event)"
        @pointermove="movePointer"
        @pointerup="finishPointer"
        @pointercancel="cancelPointer"
        @keydown="emit('handle-key', item.id, 'resize', $event)"
      >
        <Maximize2 :size="15" aria-hidden="true" />
        <span class="dashboard-grid-card__size-label">{{ item.w }} x {{ item.h }}</span>
      </button>
    </div>
  </article>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { CSSProperties } from 'vue'
import { ChevronUp, EyeOff, Grip, Maximize2 } from '@lucide/vue'
import type {
  DashboardGridBreakpoint,
  DashboardGridHandle,
  DashboardGridItem,
  DashboardGridPreset,
} from '@/composables/useDashboardGrid'

const props = defineProps<{
  item: DashboardGridItem
  label: string
  editing: boolean
  breakpoint: DashboardGridBreakpoint
  dragging?: boolean
  resizing?: boolean
  previewing?: boolean
  tabindex: number
  cardStyle: CSSProperties
}>()
const emit = defineEmits<{
  'pointer-start': [
    event: PointerEvent,
    id: DashboardGridItem['id'],
    mode: DashboardGridHandle,
    handle: HTMLElement,
  ]
  'pointer-move': [event: PointerEvent]
  'pointer-up': [event: PointerEvent]
  'pointer-cancel': [event: PointerEvent]
  'handle-key': [id: DashboardGridItem['id'], mode: DashboardGridHandle, event: KeyboardEvent]
  'focus-handle': [id: DashboardGridItem['id']]
  hide: [id: DashboardGridItem['id']]
  preset: [id: DashboardGridItem['id'], preset: DashboardGridPreset]
  'move-mobile': [id: DashboardGridItem['id'], direction: -1 | 1]
  resize: [id: DashboardGridItem['id'], width: number, height: number]
}>()

const presets: DashboardGridPreset[] = ['small', 'medium', 'large', 'wide']
const cardElement = ref<HTMLElement | null>(null)
let observer: ResizeObserver | undefined
let pressTimer: number | undefined
let pendingTouch: { pointerId: number; x: number; y: number } | undefined

function startPointer(mode: DashboardGridHandle, event: PointerEvent) {
  if (event.button !== 0 && event.pointerType !== 'touch') return
  const handle = event.currentTarget as HTMLElement
  const start = () => {
    pendingTouch = undefined
    event.preventDefault()
    emit('pointer-start', event, props.item.id, mode, handle)
  }
  if (event.pointerType === 'touch') {
    pendingTouch = { pointerId: event.pointerId, x: event.clientX, y: event.clientY }
    pressTimer = window.setTimeout(start, 150)
    return
  }
  start()
}

function finishPointer(event: PointerEvent) {
  if (pressTimer !== undefined) window.clearTimeout(pressTimer)
  pressTimer = undefined
  pendingTouch = undefined
  emit('pointer-up', event)
}

function cancelPointer(event: PointerEvent) {
  if (pressTimer !== undefined) window.clearTimeout(pressTimer)
  pressTimer = undefined
  pendingTouch = undefined
  emit('pointer-cancel', event)
}

function movePointer(event: PointerEvent) {
  if (pendingTouch?.pointerId === event.pointerId) {
    const distance = Math.hypot(event.clientX - pendingTouch.x, event.clientY - pendingTouch.y)
    if (distance > 10) {
      if (pressTimer !== undefined) window.clearTimeout(pressTimer)
      pressTimer = undefined
      pendingTouch = undefined
    }
  }
  emit('pointer-move', event)
}

function choosePreset(preset: DashboardGridPreset) {
  emit('preset', props.item.id, preset)
  const details = cardElement.value?.querySelector('details[open]')
  details?.removeAttribute('open')
}

function resizeCard(entry: ResizeObserverEntry) {
  emit('resize', props.item.id, entry.contentRect.width, entry.contentRect.height)
}

onMounted(() => {
  if (!cardElement.value || typeof ResizeObserver === 'undefined') return
  observer = new ResizeObserver((entries) => {
    const [entry] = entries
    if (entry) resizeCard(entry)
  })
  observer.observe(cardElement.value)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  if (pressTimer !== undefined) window.clearTimeout(pressTimer)
})
</script>
