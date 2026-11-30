<template>
  <header class="landing-nav">
    <div class="landing-container landing-nav__inner">
      <RouterLink class="landing-brand" to="/" aria-label="HMNS home">
        <img src="/Admin Logo.png" alt="" />
        <span>HMNS<small>Learning organizer</small></span>
      </RouterLink>
      <button
        class="landing-menu-toggle"
        type="button"
        :aria-expanded="menuOpen"
        aria-controls="landing-nav-links"
        :aria-label="menuOpen ? 'Close navigation menu' : 'Open navigation menu'"
        @click="menuOpen = !menuOpen"
      >
        <X v-if="menuOpen" :size="21" aria-hidden="true" />
        <Menu v-else :size="21" aria-hidden="true" />
      </button>
      <nav
        id="landing-nav-links"
        :class="['landing-nav__links', { 'is-open': menuOpen }]"
        aria-label="Main navigation"
      >
        <a href="#features" @click="menuOpen = false">Features</a>
        <a href="#themes" @click="menuOpen = false">Themes</a>
        <a href="#how-it-works" @click="menuOpen = false">How it works</a>
        <div class="landing-nav__actions">
          <RouterLink class="ui-button ui-button--ghost" to="/login" @click="menuOpen = false"
            >Sign in</RouterLink
          >
          <RouterLink
            class="ui-button ui-button--primary"
            :to="signedIn ? '/dashboard' : '/register'"
            @click="menuOpen = false"
          >
            {{ signedIn ? 'Open dashboard' : 'Get started' }}
          </RouterLink>
        </div>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Menu, X } from '@lucide/vue'

defineProps<{ signedIn: boolean }>()
const menuOpen = ref(false)
</script>
