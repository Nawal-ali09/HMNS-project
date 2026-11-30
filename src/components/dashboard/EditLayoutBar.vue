<template>
  <section class="dashboard-edit-bar" aria-label="Dashboard layout controls">
    <div class="dashboard-edit-bar__actions">
      <AppButton
        v-if="!editing"
        variant="secondary"
        aria-label="Edit dashboard layout"
        @click="emit('toggle-editing', true)"
      >
        <LayoutGrid :size="16" aria-hidden="true" /> Edit layout
      </AppButton>
      <template v-else>
        <span class="dashboard-edit-bar__breakpoint">{{ breakpointLabel }} layout</span>
        <AppButton variant="primary" @click="emit('toggle-editing', false)">
          <Check :size="16" aria-hidden="true" /> Done
        </AppButton>
        <AppButton
          variant="secondary"
          :disabled="!canUndo"
          aria-label="Undo layout change"
          @click="emit('undo')"
        >
          <Undo2 :size="16" aria-hidden="true" /> Undo
        </AppButton>
        <AppButton
          variant="secondary"
          :disabled="!canRedo"
          aria-label="Redo layout change"
          @click="emit('redo')"
        >
          <Redo2 :size="16" aria-hidden="true" /> Redo
        </AppButton>
        <AppButton variant="ghost" @click="emit('reset')">Reset layout</AppButton>
      </template>
    </div>
    <div v-if="editing" class="dashboard-edit-bar__tray" aria-label="Hidden dashboard cards">
      <strong>Hidden cards</strong>
      <span v-if="!hiddenCards.length" class="dashboard-edit-bar__empty">No hidden cards</span>
      <button
        v-for="card in hiddenCards"
        :key="card.id"
        class="dashboard-edit-bar__restore"
        type="button"
        @click="emit('restore', card.id)"
      >
        <Plus :size="14" aria-hidden="true" /> Add {{ GRID_CARD_LABELS[card.id] }}
      </button>
    </div>
    <p v-if="error" class="dashboard-edit-bar__error" role="alert">{{ error }}</p>
    <div v-if="toast" class="dashboard-edit-bar__toast" role="status">
      <span>{{ toast }}</span>
      <button v-if="toast.includes('reset')" type="button" @click="emit('undo')">Undo</button>
      <button
        class="dashboard-edit-bar__dismiss"
        type="button"
        aria-label="Dismiss layout message"
        @click="emit('dismiss-toast')"
      >
        <X :size="14" aria-hidden="true" />
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Check, LayoutGrid, Plus, Redo2, Undo2, X } from '@lucide/vue'
import AppButton from '@/components/ui/AppButton.vue'
import {
  GRID_CARD_LABELS,
  type DashboardGridBreakpoint,
  type DashboardGridCardId,
  type DashboardGridItem,
} from '@/composables/useDashboardGrid'

const props = defineProps<{
  editing: boolean
  breakpoint: DashboardGridBreakpoint
  hiddenCards: DashboardGridItem[]
  canUndo: boolean
  canRedo: boolean
  error: string
  toast: string
}>()
const emit = defineEmits<{
  'toggle-editing': [editing: boolean]
  reset: []
  undo: []
  redo: []
  restore: [id: DashboardGridCardId]
  'dismiss-toast': []
}>()
const breakpointLabel = computed(
  () => props.breakpoint[0].toUpperCase() + props.breakpoint.slice(1),
)
</script>
