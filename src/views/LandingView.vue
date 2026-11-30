<template>
  <div class="landing-page">
    <a class="landing-skip-link" href="#landing-main">Skip to content</a>
    <LandingNav
      :signed-in="signedIn"
      :theme="theme"
      @toggle-theme="setTheme(theme === 'light' ? 'dark' : 'light')"
    />
    <main id="landing-main">
      <HeroSection :signed-in="signedIn" />
      <FeatureStrip />
      <ProductTour :signed-in="signedIn" />
      <ConnectedDiagram />
      <ThemeShowcase
        :theme="theme"
        :accent="accent"
        @update:theme="setTheme"
        @update:accent="setAccent"
      />
      <ResponsiveSection />
      <ShortcutsBand />
      <HowItWorks />
      <LocalFirstNote />
      <FaqSection />
      <CtaSection :signed-in="signedIn" />
    </main>
    <LandingFooter :signed-in="signedIn" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import LandingNav from '@/components/landing/LandingNav.vue'
import HeroSection from '@/components/landing/HeroSection.vue'
import FeatureStrip from '@/components/landing/FeatureStrip.vue'
import ProductTour from '@/components/landing/ProductTour.vue'
import ConnectedDiagram from '@/components/landing/ConnectedDiagram.vue'
import ThemeShowcase from '@/components/landing/ThemeShowcase.vue'
import ResponsiveSection from '@/components/landing/ResponsiveSection.vue'
import ShortcutsBand from '@/components/landing/ShortcutsBand.vue'
import HowItWorks from '@/components/landing/HowItWorks.vue'
import LocalFirstNote from '@/components/landing/LocalFirstNote.vue'
import FaqSection from '@/components/landing/FaqSection.vue'
import CtaSection from '@/components/landing/CtaSection.vue'
import LandingFooter from '@/components/landing/LandingFooter.vue'
import { useReveal } from '@/composables/useReveal'
import { useSessionCta } from '@/composables/useSessionCta'
import '@/assets/landing.css'

type Theme = 'light' | 'dark'
type Accent = 'blue' | 'navy' | 'gold'

const theme = ref<Theme>('light')
const accent = ref<Accent>('blue')
const { signedIn } = useSessionCta()
useReveal()

function setTheme(value: Theme, persist = true) {
  theme.value = value
  document.documentElement.dataset.theme = value
  document.body.classList.toggle('dark-mode', value === 'dark')
  if (persist) localStorage.setItem('theme', value)
}

function setAccent(value: Accent) {
  accent.value = value
  document.documentElement.dataset.accent = value
  localStorage.setItem('accentColor', value)
}

onMounted(() => {
  const savedTheme = localStorage.getItem('theme')
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  setTheme(savedTheme === 'dark' || (!savedTheme && prefersDark) ? 'dark' : 'light', false)

  const savedAccent = localStorage.getItem('accentColor')
  setAccent(savedAccent === 'navy' || savedAccent === 'gold' ? savedAccent : 'blue')
})
</script>
