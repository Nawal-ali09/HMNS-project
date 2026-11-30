<template>
  <div class="landing-phone-frame" role="img" :aria-label="label">
    <div class="landing-phone-screen" aria-hidden="true">
      <div class="landing-phone-notch" aria-hidden="true" />
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ label: string }>()
</script>
