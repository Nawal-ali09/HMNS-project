<template>
  <Transition name="resource-overlay">
    <div v-if="visible" class="upload-drop-overlay" aria-live="polite">
      <div>
        <FileUp :size="42" aria-hidden="true" />
        <strong>Drop PDFs to upload</strong>
        <span>Multiple files are supported</span>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { FileUp } from '@lucide/vue'

defineProps<{ visible: boolean }>()
</script>

<style scoped>
.upload-drop-overlay {
  position: fixed;
  z-index: 80;
  display: grid;
  place-items: center;
  inset: 0;
  border: 4px dashed var(--color-accent);
  background: color-mix(in srgb, var(--color-surface) 94%, transparent);
  color: var(--color-text);
}
.upload-drop-overlay > div {
  display: grid;
  justify-items: center;
  gap: var(--space-3);
  padding: var(--space-8);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  box-shadow: var(--shadow-popover);
  font-size: var(--text-h3);
}
.upload-drop-overlay span {
  color: var(--color-text-muted);
  font-size: var(--text-small);
}
.resource-overlay-enter-active,
.resource-overlay-leave-active {
  transition: opacity var(--duration-fast) ease;
}
.resource-overlay-enter-from,
.resource-overlay-leave-to {
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .resource-overlay-enter-active,
  .resource-overlay-leave-active {
    transition: none;
  }
}
</style>
