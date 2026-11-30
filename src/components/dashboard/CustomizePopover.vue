<template>
  <div class="dashboard-customize">
    <AppButton variant="secondary" :aria-expanded="open" @click="open = !open">
      <SlidersHorizontal :size="16" aria-hidden="true" /> Show cards
    </AppButton>
    <div
      v-if="open"
      class="dashboard-customize__panel"
      role="dialog"
      aria-label="Show dashboard cards"
    >
      <header>
        <strong>Dashboard cards</strong>
        <button
          type="button"
          class="dashboard-icon-button"
          aria-label="Close card visibility"
          @click="open = false"
        >
          <X :size="16" aria-hidden="true" />
        </button>
      </header>
      <p v-if="error" class="dashboard-inline-error" role="alert">{{ error }}</p>
      <ul>
        <li v-for="card in cards" :key="card.id">
          <label>
            <input
              type="checkbox"
              :checked="!card.hidden"
              @change="emit('visibility', card.id, !($event.target as HTMLInputElement).checked)"
            />
            {{ GRID_CARD_LABELS[card.id] }}
          </label>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { SlidersHorizontal, X } from '@lucide/vue'
import AppButton from '@/components/ui/AppButton.vue'
import {
  GRID_CARD_LABELS,
  type DashboardGridCardId,
  type DashboardGridItem,
} from '@/composables/useDashboardGrid'

defineProps<{ cards: DashboardGridItem[]; error: string }>()
const emit = defineEmits<{
  visibility: [id: DashboardGridCardId, hidden: boolean]
}>()
const open = ref(false)
</script>
