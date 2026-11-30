<template>
  <div class="landing-page">
    <LandingNav :signed-in="isSignedIn" />
    <main>
      <HeroSection :signed-in="isSignedIn" />
      <FeaturesSection />
      <FeatureShowcase />
      <ThemeShowcase
        :theme="theme"
        :accent="accent"
        @update:theme="setTheme"
        @update:accent="setAccent"
      />
      <ResponsiveSection />
      <HowItWorks />
      <section class="landing-local-note" aria-label="Local data storage">
        <div class="landing-local-note__icon"><ShieldCheck :size="21" aria-hidden="true" /></div>
        <p>
          <strong>Local-first, for now.</strong> Your data is saved in this browser on this device.
          It is not yet synced across browsers or devices.
        </p>
      </section>
      <CtaSection :signed-in="isSignedIn" />
    </main>
    <LandingFooter />
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { ShieldCheck } from '@lucide/vue'
import LandingNav from '@/components/landing/LandingNav.vue'
import HeroSection from '@/components/landing/HeroSection.vue'
import FeaturesSection from '@/components/landing/FeaturesSection.vue'
import FeatureShowcase from '@/components/landing/FeatureShowcase.vue'
import ThemeShowcase from '@/components/landing/ThemeShowcase.vue'
import ResponsiveSection from '@/components/landing/ResponsiveSection.vue'
import HowItWorks from '@/components/landing/HowItWorks.vue'
import CtaSection from '@/components/landing/CtaSection.vue'
import LandingFooter from '@/components/landing/LandingFooter.vue'
import '@/assets/landing.css'

type Theme = 'light' | 'dark'
type Accent = 'blue' | 'navy' | 'gold'

const theme = ref<Theme>('light')
const accent = ref<Accent>('blue')

// Authentication currently has no persisted session marker; keep CTAs public
// until the existing auth flow exposes a real signed-in state.
const isSignedIn = ref(false)
let revealObserver: IntersectionObserver | undefined

function setTheme(value: Theme) {
  theme.value = value
  document.documentElement.dataset.theme = value
  document.body.classList.toggle('dark-mode', value === 'dark')
  localStorage.setItem('theme', value)
}

function setAccent(value: Accent) {
  accent.value = value
  document.documentElement.dataset.accent = value
  localStorage.setItem('accentColor', value)
}

onMounted(() => {
  const savedTheme = localStorage.getItem('theme')
  setTheme(savedTheme === 'dark' ? 'dark' : 'light')

  const savedAccent = localStorage.getItem('accentColor')
  setAccent(savedAccent === 'navy' || savedAccent === 'gold' ? savedAccent : 'blue')

  if (
    !('IntersectionObserver' in window) ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    document.querySelectorAll('.landing-reveal').forEach((element) => {
      element.classList.add('is-visible')
    })
    return
  }

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          revealObserver?.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.12 },
  )

  document
    .querySelectorAll('.landing-reveal')
    .forEach((element) => revealObserver?.observe(element))
})

onUnmounted(() => revealObserver?.disconnect())
</script>
