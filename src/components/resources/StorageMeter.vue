<template>
  <section class="storage-meter" aria-label="Browser storage">
    <div class="storage-meter__heading" aria-live="polite">
      <strong>Storage</strong>
      <span>{{ usedLabel }} of ~5 MB used</span>
    </div>
    <div
      class="storage-meter__track"
      :class="`storage-meter__track--${tone}`"
      role="progressbar"
      :aria-valuenow="Math.min(100, percent)"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-label="Estimated browser storage used"
    >
      <span :style="{ width: `${Math.min(100, percent)}%` }" />
    </div>
    <p v-if="largest.length" class="storage-meter__hint" aria-live="polite">
      Largest PDFs:
      <span v-for="(resource, index) in largest" :key="resource.id">
        {{ resource.name }} ({{ formatBytes(resource.size ?? 0) }})<span
          v-if="index < largest.length - 1"
          >,
        </span>
      </span>
    </p>
    <p v-if="warning" class="storage-meter__warning" role="status" aria-live="polite">
      Storage is nearly full. Delete large files to make room.
    </p>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RESOURCE_STORAGE_LIMIT } from '@/composables/useResources'
import type { Resource } from '@/services/localData'

const props = defineProps<{ usage: number; resources: Resource[] }>()
const percent = computed(() => Math.round((props.usage / RESOURCE_STORAGE_LIMIT) * 100))
const tone = computed(() =>
  percent.value >= 95 ? 'danger' : percent.value >= 80 ? 'warning' : 'safe',
)
const warning = computed(() => percent.value >= 80)
const usedLabel = computed(() => `${(props.usage / 1024 ** 2).toFixed(2)} MB`)
const largest = computed(() =>
  [...props.resources].sort((a, b) => (b.size ?? 0) - (a.size ?? 0)).slice(0, 3),
)

function formatBytes(bytes: number) {
  return bytes < 1024 ** 2
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / 1024 ** 2).toFixed(1)} MB`
}
</script>

<style scoped>
.storage-meter {
  display: grid;
  gap: var(--space-2);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
}
.storage-meter__heading {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
  color: var(--color-text-secondary);
  font-size: var(--text-small);
}
.storage-meter__heading strong {
  color: var(--color-text);
}
.storage-meter__track {
  height: var(--space-2);
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: var(--color-surface-muted);
}
.storage-meter__track span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--color-success);
  transition: width var(--duration-fast) ease;
}
.storage-meter__track--warning span {
  background: var(--color-warning);
}
.storage-meter__track--danger span {
  background: var(--color-danger);
}
.storage-meter__hint,
.storage-meter__warning {
  margin: 0;
  color: var(--color-text-muted);
  font-size: var(--text-small);
}
.storage-meter__warning {
  color: var(--color-warning);
}
</style>
