<template>
  <header class="landing-nav">
    <div class="landing-container landing-nav__inner">
      <RouterLink class="landing-brand" to="/" aria-label="HMNS home">
        <img src="/HNMS_Logo.png" alt="" class="landing-brand__logo landing-brand__logo--light" />
        <img
          src="/HMNS__White_Logo.png"
          alt=""
          class="landing-brand__logo landing-brand__logo--dark"
        />
        <img src="/HNMS_Icon.png" alt="" class="landing-brand__icon" />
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
        <a href="#tour" @click="menuOpen = false">Tour</a>
        <a href="#themes" @click="menuOpen = false">Themes</a>
        <a href="#faq" @click="menuOpen = false">FAQ</a>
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
          <button
            class="landing-theme-toggle landing-theme-toggle--desktop"
            type="button"
            :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
            @click="emit('toggle-theme')"
          >
            <Sun v-if="theme === 'dark'" :size="17" aria-hidden="true" />
            <Moon v-else :size="17" aria-hidden="true" />
          </button>
        </div>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Menu, Moon, Sun, X } from '@lucide/vue'

defineProps<{ signedIn: boolean; theme: 'light' | 'dark' }>()
const emit = defineEmits<{ 'toggle-theme': [] }>()
const menuOpen = ref(false)
</script>
