<template>
  <footer class="landing-footer">
    <div class="landing-container landing-footer__main">
      <RouterLink class="landing-brand" to="/" aria-label="HMNS home">
        <img src="/HNMS_Logo.png" alt="" class="landing-brand__logo landing-brand__logo--light" />
        <img
          src="/HMNS__White_Logo.png"
          alt=""
          class="landing-brand__logo landing-brand__logo--dark"
        />
      </RouterLink>
      <p>One place to bring your learning life together.</p>
      <nav aria-label="Footer navigation">
        <a href="#features">Features</a>
        <a href="#tour">Tour</a>
        <a href="#themes">Themes</a>
        <a href="#faq">FAQ</a>
        <a href="#landing-main">Back to top</a>
        <RouterLink to="/login">Sign in</RouterLink>
        <RouterLink :to="signedIn ? '/dashboard' : '/register'">
          {{ signedIn ? 'Open dashboard' : 'Get started' }}
        </RouterLink>
      </nav>
    </div>
    <div class="landing-container landing-footer__bottom">
      <span>© {{ year }} HMNS Student Learning Organizer</span>
      <span>Local-first, student-focused.</span>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'

defineProps<{ signedIn: boolean }>()
const year = new Date().getFullYear()
</script>
