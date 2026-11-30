<template>
  <section class="landing-cta-section">
    <div class="landing-container">
      <div class="landing-cta landing-reveal">
        <div class="landing-cta__glow" aria-hidden="true" />
        <div class="landing-cta__copy">
          <span class="landing-eyebrow">Your next semester starts here</span>
          <h2>Make space for what matters: learning.</h2>
          <p>Bring your academic life into one thoughtful workspace.</p>
        </div>
        <RouterLink
          class="ui-button ui-button--primary landing-button"
          :to="signedIn ? '/dashboard' : '/register'"
        >
          {{ signedIn ? 'Open dashboard' : 'Get started' }}
          <ArrowRight :size="17" aria-hidden="true" />
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ArrowRight } from '@lucide/vue'

defineProps<{ signedIn: boolean }>()
</script>
