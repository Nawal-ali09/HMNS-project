<template>
  <footer class="landing-footer">
    <div class="landing-container landing-footer__main">
      <RouterLink class="landing-brand" to="/" aria-label="HMNS home">
        <img src="/Admin Logo.png" alt="" />
        <span>HMNS<small>Learning organizer</small></span>
      </RouterLink>
      <p>One place to bring your learning life together.</p>
      <nav aria-label="Footer navigation">
        <a href="#features">Features</a>
        <a href="#themes">Themes</a>
        <a href="#how-it-works">How it works</a>
        <RouterLink to="/login">Sign in</RouterLink>
        <RouterLink to="/register">Create account</RouterLink>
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

const year = new Date().getFullYear()
</script>
