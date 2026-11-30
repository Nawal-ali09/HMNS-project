<template>
  <section class="landing-section landing-local-section">
    <div class="landing-container">
      <AppCard class="landing-local-note landing-reveal">
        <div class="landing-local-note__icon"><ShieldCheck :size="22" aria-hidden="true" /></div>
        <div>
          <span class="landing-eyebrow">Local-first today</span>
          <h2>Your data stays in this browser.</h2>
          <p>
            HMNS currently stores your workspace in this browser's local storage. It is not uploaded
            to a server or synced across devices. Clearing this browser's site data removes it.
            Encrypted sync across devices is a future goal, not a feature today.
          </p>
        </div>
      </AppCard>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ShieldCheck } from '@lucide/vue'
import AppCard from '@/components/ui/AppCard.vue'
</script>
