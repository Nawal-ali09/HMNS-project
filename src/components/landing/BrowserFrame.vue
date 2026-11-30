<template>
  <section class="landing-browser-frame" :aria-label="label">
    <header class="landing-browser-frame__chrome" aria-hidden="true">
      <i /><i /><i />
      <span>{{ title }}</span>
      <Ellipsis :size="16" />
    </header>
    <div class="landing-browser-frame__content">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
import { Ellipsis } from '@lucide/vue'

defineProps<{ title: string; label: string }>()
</script>
