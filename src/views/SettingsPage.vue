<template>
  <AppShell>
    <div class="settings-page">
      <AppPageHeader title="Settings" :subtitle="`${greeting} Make this space feel like yours.`" />

      <AppCard class="settings-card">
        <div class="settings-card__header">
          <div>
            <h2>Appearance</h2>
            <p class="settings-tagline">Your choices are saved automatically.</p>
          </div>
        </div>

        <section class="settings-section" aria-labelledby="theme-title">
          <div class="settings-section__copy">
            <h3 id="theme-title">Theme</h3>
            <p>Choose a comfortable look for your workspace.</p>
          </div>
          <label class="theme-toggle">
            <input
              v-model="isDarkMode"
              type="checkbox"
              role="switch"
              aria-label="Enable dark mode"
              :aria-checked="isDarkMode"
              @change="applyTheme()"
            />
            <span>{{ isDarkMode ? 'Dark mode' : 'Light mode' }}</span>
          </label>
        </section>

        <section class="settings-section" aria-labelledby="accent-title">
          <div class="settings-section__copy">
            <h3 id="accent-title">Accent color</h3>
            <p>Choose a single color or a coordinated logo palette.</p>
          </div>
          <div class="accent-options" role="group" aria-labelledby="accent-title">
            <button
              v-for="color in accentOptions"
              :key="color.value"
              type="button"
              class="accent-button"
              :aria-label="`Use HMNS ${color.name} accent`"
              :aria-pressed="selectedAccent === color.value"
              @click="setAccentColor(color.value)"
            >
              <span
                class="accent-button__swatch"
                :style="{ background: color.swatch }"
                aria-hidden="true"
              />
              {{ color.name }}
            </button>
          </div>
        </section>

        <section class="settings-section" aria-labelledby="sample-data-title">
          <div class="settings-section__copy">
            <h3 id="sample-data-title">Sample data</h3>
            <p>A computer engineering semester so you can try everything. Remove it anytime.</p>
          </div>
          <div class="settings-sample-actions">
            <AppButton variant="secondary" @click="loadSamples">Load sample data</AppButton>
            <AppButton variant="danger" @click="removeConfirmationOpen = true">
              Remove sample data
            </AppButton>
          </div>
          <Transition name="settings-sample-toast">
            <p
              v-if="sampleToastMessage"
              class="settings-sample-toast"
              role="status"
              aria-live="polite"
            >
              {{ sampleToastMessage }}
            </p>
          </Transition>
        </section>
      </AppCard>
      <AppModal
        :open="removeConfirmationOpen"
        title="Remove sample data?"
        description="Only items marked as sample data will be removed. Your own items will stay."
        @close="removeConfirmationOpen = false"
      >
        <p>
          This removes the sample courses, assignments, notes, tasks, events, study sessions, and
          PDFs.
        </p>
        <template #footer>
          <AppButton variant="secondary" @click="removeConfirmationOpen = false">Cancel</AppButton>
          <AppButton variant="danger" @click="removeSamples">Remove sample data</AppButton>
        </template>
      </AppModal>
    </div>
  </AppShell>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import AppShell from '@/components/AppShell.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppPageHeader from '@/components/ui/AppPageHeader.vue'
import AppModal from '@/components/ui/AppModal.vue'
import { clearSampleData, loadSampleData } from '@/services/sampleLoader'

const savedTheme = localStorage.getItem('theme')
const isDarkMode = ref(
  savedTheme === 'dark' ||
    (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches),
)
const accentOptions = [
  { name: 'Blue', value: 'blue', swatch: '#176bb4' },
  { name: 'Navy', value: 'navy', swatch: '#003092' },
  { name: 'Gold', value: 'gold', swatch: '#f69513' },
] as const
type AccentValue = (typeof accentOptions)[number]['value']
const selectedAccent = ref<AccentValue>('blue')
const removeConfirmationOpen = ref(false)
const sampleToastMessage = ref('')
let sampleToastTimer: ReturnType<typeof setTimeout> | undefined
const greetings = [
  'Hi there!',
  'Hola!',
  'Bonjour!',
  'Hallo!',
  'Ciao!',
  'Olá!',
  'नमस्ते!',
  '你好!',
  'Salam!',
]
const greeting = ref(greetings[0])
let greetingIndex = 0
let greetingInterval: number | undefined

function applyTheme(persist = true) {
  const theme = isDarkMode.value ? 'dark' : 'light'
  document.documentElement.dataset.theme = theme
  document.body.classList.toggle('dark-mode', isDarkMode.value)
  if (persist) localStorage.setItem('theme', theme)
}

function setAccentColor(value: AccentValue) {
  selectedAccent.value = value
  document.documentElement.dataset.accent = value
  localStorage.setItem('accentColor', value)
}

function showSampleToast(message: string) {
  if (sampleToastTimer !== undefined) clearTimeout(sampleToastTimer)
  sampleToastMessage.value = message
  sampleToastTimer = setTimeout(() => {
    sampleToastMessage.value = ''
  }, 4000)
}

function loadSamples() {
  try {
    showSampleToast(loadSampleData().message)
  } catch (error) {
    showSampleToast(error instanceof Error ? error.message : 'Could not load sample data.')
  }
}

function removeSamples() {
  removeConfirmationOpen.value = false
  try {
    showSampleToast(clearSampleData().message)
  } catch (error) {
    showSampleToast(error instanceof Error ? error.message : 'Could not remove sample data.')
  }
}

onMounted(() => {
  applyTheme(false)
  const savedAccent = localStorage.getItem('accentColor')
  setAccentColor(savedAccent === 'navy' || savedAccent === 'gold' ? savedAccent : 'blue')

  greetingInterval = window.setInterval(() => {
    greetingIndex = (greetingIndex + 1) % greetings.length
    greeting.value = greetings[greetingIndex]
  }, 2000)
})

onUnmounted(() => {
  if (greetingInterval !== undefined) {
    window.clearInterval(greetingInterval)
  }
  if (sampleToastTimer !== undefined) clearTimeout(sampleToastTimer)
})
</script>

<style scoped>
.settings-page {
  display: grid;
  width: 100%;
  min-width: 0;
  gap: var(--space-6);
}

.settings-page :deep(.ui-page-header h1) {
  background: var(--accent-gradient);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
}

.settings-page :deep(.ui-page-header) {
  width: 100%;
  min-width: 0;
}

.settings-card {
  display: grid;
  width: 100%;
  max-width: 48rem;
  min-width: 0;
  justify-self: start;
  gap: var(--space-6);
  padding: var(--space-6);
}

.settings-card__header h2,
.settings-section h3 {
  margin: 0;
  color: var(--color-text);
}

.settings-card__header h2 {
  font-size: var(--text-h2);
}

.settings-tagline,
.settings-section__copy p {
  margin: var(--space-2) 0 0;
  color: var(--color-text-muted);
  font-size: var(--text-small);
}

.settings-section {
  display: grid;
  gap: var(--space-4);
  padding-top: var(--space-6);
  border-top: 1px solid var(--color-border);
}

.settings-sample-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.settings-sample-toast {
  width: fit-content;
  margin: 0;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-accent-border);
  border-radius: var(--radius-control);
  background: var(--color-accent-soft);
  color: var(--color-text-secondary);
  font-size: var(--text-small);
}

.settings-sample-toast-enter-active,
.settings-sample-toast-leave-active {
  transition:
    opacity var(--duration-fast) ease,
    transform var(--duration-fast) ease;
}

.settings-sample-toast-enter-from,
.settings-sample-toast-leave-to {
  opacity: 0;
  transform: translateY(-0.25rem);
}

.settings-section h3 {
  font-size: var(--text-h3);
}

.theme-toggle {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  gap: var(--space-3);
  justify-self: start;
  color: var(--color-text-secondary);
  font-size: var(--text-small);
  font-weight: 600;
  cursor: pointer;
}

.theme-toggle input {
  width: 1.125rem;
  height: 1.125rem;
  margin: 0;
  accent-color: var(--color-accent);
}

.accent-options {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.accent-button {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: var(--color-surface);
  color: var(--color-text-secondary);
  font-size: var(--text-small);
  font-weight: 600;
}

.accent-button {
  transition:
    border-color var(--duration-fast) ease,
    background-color var(--duration-fast) ease,
    color var(--duration-fast) ease;
}

.accent-button:hover {
  border-color: var(--color-border-strong);
  background: var(--color-surface-hover);
}

.accent-button[aria-pressed='true'] {
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.accent-button__swatch {
  width: 1rem;
  height: 1rem;
  flex: 0 0 auto;
  border-radius: var(--radius-pill);
}

.accent-button__swatch {
  border: 1px solid var(--color-border);
}

@media (max-width: 48rem) {
  .settings-card {
    padding: var(--space-4);
  }
}

@media (prefers-reduced-motion: reduce) {
  .settings-sample-toast-enter-active,
  .settings-sample-toast-leave-active {
    transition: none;
  }
}
</style>
