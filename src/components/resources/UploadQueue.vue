<template>
  <section v-if="items.length" class="upload-queue" aria-labelledby="upload-queue-heading">
    <header>
      <h2 id="upload-queue-heading">Upload queue</h2>
      <span aria-live="polite">{{ summary }}</span>
    </header>
    <ul>
      <li v-for="item in items" :key="item.id" :class="`upload-queue__item--${item.state}`">
        <span class="upload-queue__icon" aria-hidden="true">
          <Check v-if="item.state === 'done'" :size="17" />
          <CircleAlert v-else-if="item.state === 'error'" :size="17" />
          <LoaderCircle v-else :size="17" />
        </span>
        <strong>{{ item.name }}</strong>
        <span>{{ item.state === 'error' ? item.error : item.state }}</span>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Check, CircleAlert, LoaderCircle } from '@lucide/vue'

export interface UploadQueueItem {
  id: string
  name: string
  state: 'reading' | 'saving' | 'done' | 'error'
  error?: string
}

const props = defineProps<{ items: UploadQueueItem[] }>()
const summary = computed(
  () => `${props.items.filter((item) => item.state === 'done').length} complete`,
)
</script>

<style scoped>
.upload-queue {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
}
.upload-queue header,
.upload-queue li {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
.upload-queue header {
  justify-content: space-between;
}
.upload-queue h2 {
  margin: 0;
  font-size: var(--text-h3);
}
.upload-queue header > span,
.upload-queue li > span:last-child {
  color: var(--color-text-muted);
  font-size: var(--text-small);
}
.upload-queue ul {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.upload-queue li {
  min-width: 0;
}
.upload-queue li strong {
  overflow: hidden;
  flex: 1;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.upload-queue__icon {
  display: grid;
  place-items: center;
  color: var(--color-accent);
}
.upload-queue__item--done .upload-queue__icon {
  color: var(--color-success);
  animation: upload-check var(--duration-fast) ease-out;
}
.upload-queue__item--error .upload-queue__icon,
.upload-queue__item--error > span:last-child {
  color: var(--color-danger);
}
@keyframes upload-check {
  50% {
    transform: scale(1.3);
  }
}
@media (prefers-reduced-motion: reduce) {
  .upload-queue__item--done .upload-queue__icon {
    animation: none;
  }
}
</style>
