<template>
  <section id="themes" class="landing-section landing-theme-section">
    <div class="landing-container landing-theme-grid">
      <div class="landing-theme-copy landing-reveal">
        <span class="landing-eyebrow">A workspace that feels like yours</span>
        <h2>Choose a look that helps you focus.</h2>
        <p>
          Switch between light and dark mode, then choose a blue, navy, or gold accent. Your choice
          is saved for this browser.
        </p>
        <div class="landing-theme-controls">
          <div class="landing-theme-control">
            <span>Appearance</span>
            <div class="landing-segmented" role="group" aria-label="Choose appearance">
              <button
                type="button"
                :aria-pressed="theme === 'light'"
                @click="$emit('update:theme', 'light')"
              >
                <Sun :size="15" /> Light
              </button>
              <button
                type="button"
                :aria-pressed="theme === 'dark'"
                @click="$emit('update:theme', 'dark')"
              >
                <Moon :size="15" /> Dark
              </button>
            </div>
          </div>
          <div class="landing-theme-control">
            <span>Accent color</span>
            <div class="landing-swatches" role="group" aria-label="Choose accent color">
              <button
                v-for="option in accents"
                :key="option.value"
                type="button"
                :class="{ 'is-selected': accent === option.value }"
                :aria-label="`${option.label} accent`"
                :aria-pressed="accent === option.value"
                @click="$emit('update:accent', option.value)"
              >
                <i :class="`is-${option.value}`" />{{ option.label }}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div
        class="landing-theme-preview landing-reveal"
        aria-label="Live preview of the selected theme"
      >
        <div class="landing-theme-preview__bar">
          <span /><span /><span /><small>HMNS workspace</small>
        </div>
        <div class="landing-theme-preview__body">
          <div class="landing-theme-preview__sidebar">
            <span class="is-active"><LayoutDashboard :size="15" /></span
            ><span><ClipboardList :size="15" /></span><span><CalendarDays :size="15" /></span
            ><span><BookOpen :size="15" /></span>
          </div>
          <div class="landing-theme-preview__main">
            <small>WEDNESDAY, NOVEMBER 12</small>
            <h3>Your learning space</h3>
            <div class="landing-theme-preview__card">
              <span><ClipboardList :size="16" /></span>
              <div><strong>Research essay</strong><small>Due tomorrow · Biology</small></div>
              <span class="ui-badge ui-badge--warning">Up next</span>
            </div>
            <div class="landing-theme-preview__progress">
              <span><strong>Course progress</strong><small>Introduction to Biology</small></span
              ><b>68%</b><i><em /></i>
            </div>
            <div class="landing-theme-preview__dots"><i /><i /><i /><i /><i /><i /></div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { BookOpen, CalendarDays, ClipboardList, LayoutDashboard, Moon, Sun } from '@lucide/vue'

defineProps<{ theme: 'light' | 'dark'; accent: 'blue' | 'navy' | 'gold' }>()
defineEmits<{
  'update:theme': [value: 'light' | 'dark']
  'update:accent': [value: 'blue' | 'navy' | 'gold']
}>()
const accents = [
  { value: 'blue', label: 'Blue' },
  { value: 'navy', label: 'Navy' },
  { value: 'gold', label: 'Gold' },
] as const
</script>
