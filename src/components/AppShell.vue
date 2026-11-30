<template>
  <div v-if="isPublicPage" class="public-shell">
    <slot />
  </div>

  <div v-else class="app-shell" :class="{ 'app-shell--collapsed': sidebarCollapsed }">
    <aside class="app-sidebar" aria-label="Main navigation">
      <RouterLink class="app-brand" to="/dashboard" aria-label="HMNS Learning Organizer home">
        <img v-if="sidebarCollapsed" src="/HNMS_Icon.png" alt="" class="app-brand__icon" />
        <template v-else>
          <img src="/HNMS_Logo.png" alt="" class="app-brand__logo app-brand__logo--light" />
          <img src="/HMNS__White_Logo.png" alt="" class="app-brand__logo app-brand__logo--dark" />
        </template>
      </RouterLink>

      <div class="app-sidebar__section-label">Workspace</div>
      <nav class="app-nav">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="app-nav__item"
          exact-active-class="is-active"
          :title="sidebarCollapsed ? item.label : undefined"
        >
          <component :is="item.icon" :size="19" :stroke-width="1.8" aria-hidden="true" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="app-sidebar__footer">
        <RouterLink
          to="/settings"
          class="app-nav__item"
          exact-active-class="is-active"
          :title="sidebarCollapsed ? 'Settings' : undefined"
        >
          <Settings :size="19" :stroke-width="1.8" aria-hidden="true" />
          <span>Settings</span>
        </RouterLink>
        <button class="app-nav__item app-nav__logout" type="button" @click="confirmLogout">
          <LogOut :size="19" :stroke-width="1.8" aria-hidden="true" />
          <span>Log out</span>
        </button>
      </div>
    </aside>

    <div class="app-main">
      <Transition name="app-sample-banner">
        <div
          v-if="sampleDataVisible && !sampleBannerDismissed"
          class="app-sample-banner"
          role="status"
          aria-live="polite"
        >
          <span>You're viewing sample data.</span>
          <RouterLink to="/settings">Remove it</RouterLink>
          <button
            type="button"
            class="app-sample-banner__dismiss"
            aria-label="Dismiss sample data notice"
            @click="dismissBanner"
          >
            <X :size="16" aria-hidden="true" />
          </button>
        </div>
      </Transition>
      <header class="app-topbar" :class="{ 'app-topbar--search-open': mobileSearchOpen }">
        <button
          class="ui-button ui-button--ghost ui-button--icon app-collapse-button"
          type="button"
          :aria-label="sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
          :aria-pressed="sidebarCollapsed"
          @click="sidebarCollapsed = !sidebarCollapsed"
        >
          <PanelLeftOpen v-if="sidebarCollapsed" :size="19" aria-hidden="true" />
          <PanelLeftClose v-else :size="19" aria-hidden="true" />
        </button>

        <button
          class="ui-button ui-button--ghost ui-button--icon app-mobile-search-toggle"
          type="button"
          :aria-label="mobileSearchOpen ? 'Close search' : 'Open search'"
          :aria-expanded="mobileSearchOpen"
          @click="toggleMobileSearch"
        >
          <X v-if="mobileSearchOpen" :size="19" aria-hidden="true" />
          <Search v-else :size="19" aria-hidden="true" />
        </button>

        <div ref="mobileSearchContainer" class="app-global-search" @keydown.esc="closeMobileSearch">
          <SearchField
            v-model="searchQuery"
            placeholder="Search assignments, notes, courses…"
            label="Search all your learning items"
          />
          <div v-if="searchQuery.trim()" class="app-search-results" role="listbox">
            <RouterLink
              v-for="(result, index) in searchResults"
              :key="`${result.category}-${index}-${result.label}`"
              :to="result.to"
              class="app-search-result"
              role="option"
              @click="closeMobileSearch"
            >
              <component :is="result.icon" :size="17" aria-hidden="true" />
              <span>
                <strong>{{ result.label }}</strong>
                <small>{{ result.category }}</small>
              </span>
              <ArrowUpRight :size="15" aria-hidden="true" />
            </RouterLink>
            <p v-if="!searchResults.length" class="app-search-empty">No matches found.</p>
          </div>
        </div>

        <div class="app-topbar__actions">
          <div class="app-quick-add">
            <AppButton
              variant="secondary"
              aria-label="Quick add"
              :aria-expanded="quickAddOpen"
              aria-haspopup="menu"
              @click="quickAddOpen = !quickAddOpen"
            >
              <Plus :size="17" aria-hidden="true" />
              <span>Quick add</span>
              <ChevronDown :size="15" aria-hidden="true" />
            </AppButton>
            <div v-if="quickAddOpen" class="app-quick-menu" role="menu">
              <RouterLink
                v-for="item in quickActions"
                :key="item.label"
                :to="item.to"
                class="app-quick-menu__item"
                role="menuitem"
                @click="quickAddOpen = false"
              >
                <component :is="item.icon" :size="17" aria-hidden="true" />
                <span>{{ item.label }}</span>
              </RouterLink>
            </div>
          </div>
          <TimerChip />
          <AppAvatar name="Nawal" />
        </div>
      </header>

      <div class="app-content">
        <slot />
      </div>
    </div>

    <nav class="app-mobile-nav" aria-label="Mobile navigation">
      <RouterLink
        v-for="item in mobileItems"
        :key="item.to"
        :to="item.to"
        class="app-mobile-nav__item"
        exact-active-class="is-active"
      >
        <component :is="item.icon" :size="20" :stroke-width="1.8" aria-hidden="true" />
        <span>{{ item.label }}</span>
      </RouterLink>
      <button
        class="app-mobile-nav__item"
        type="button"
        :aria-expanded="moreOpen"
        @click="moreOpen = !moreOpen"
      >
        <Menu :size="20" :stroke-width="1.8" aria-hidden="true" />
        <span>More</span>
      </button>
    </nav>

    <div v-if="moreOpen" class="app-more-scrim" @click.self="moreOpen = false">
      <section class="app-more-sheet" aria-label="More navigation">
        <div class="app-more-sheet__handle" aria-hidden="true" />
        <p>More</p>
        <RouterLink
          v-for="item in moreItems"
          :key="item.to"
          :to="item.to"
          class="app-more-sheet__item"
          @click="moreOpen = false"
        >
          <component :is="item.icon" :size="19" aria-hidden="true" />
          {{ item.label }}
        </RouterLink>
        <button class="app-more-sheet__item" type="button" @click="confirmLogout">
          <LogOut :size="19" aria-hidden="true" />
          Log out
        </button>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  X,
} from '@lucide/vue'
import AppAvatar from '@/components/ui/AppAvatar.vue'
import AppButton from '@/components/ui/AppButton.vue'
import SearchField from '@/components/ui/SearchField.vue'
import TimerChip from '@/components/dashboard/TimerChip.vue'
import { localData } from '@/services/localData'
import {
  dismissSampleBanner,
  isSampleBannerDismissed,
  SAMPLE_DATA_CHANGED_EVENT,
  SAMPLE_DATA_MARKER_KEY,
  sampleDataExists,
} from '@/services/sampleLoader'

const route = useRoute()
const router = useRouter()
const isPublicPage = computed(() => ['/login', '/signup'].includes(route.path))
const sidebarCollapsed = ref(false)
const moreOpen = ref(false)
const quickAddOpen = ref(false)
const searchQuery = ref('')
const mobileSearchOpen = ref(false)
const mobileSearchContainer = ref<HTMLElement | null>(null)
const sampleDataVisible = ref(false)
const sampleBannerDismissed = ref(false)

async function toggleMobileSearch() {
  mobileSearchOpen.value = !mobileSearchOpen.value
  if (mobileSearchOpen.value) {
    await nextTick()
    mobileSearchContainer.value?.querySelector('input')?.focus()
  } else {
    searchQuery.value = ''
  }
}

function closeMobileSearch() {
  mobileSearchOpen.value = false
  searchQuery.value = ''
}

onMounted(() => {
  const root = document.documentElement
  const savedTheme = localStorage.getItem('theme')
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const theme = savedTheme === 'dark' || (!savedTheme && prefersDark) ? 'dark' : 'light'
  root.dataset.theme = theme
  document.body.classList.toggle('dark-mode', theme === 'dark')
  const savedAccent = localStorage.getItem('accentColor')
  root.dataset.accent = savedAccent === 'navy' || savedAccent === 'gold' ? savedAccent : 'blue'
  refreshSampleBanner()
  window.addEventListener(SAMPLE_DATA_CHANGED_EVENT, refreshSampleBanner)
  window.addEventListener('storage', handleSampleDataStorage)
})

onUnmounted(() => {
  window.removeEventListener(SAMPLE_DATA_CHANGED_EVENT, refreshSampleBanner)
  window.removeEventListener('storage', handleSampleDataStorage)
})

function refreshSampleBanner() {
  sampleDataVisible.value = sampleDataExists()
  sampleBannerDismissed.value = isSampleBannerDismissed()
}

function handleSampleDataStorage(event: StorageEvent) {
  if (event.key === SAMPLE_DATA_MARKER_KEY || event.key === null) refreshSampleBanner()
}

function dismissBanner() {
  dismissSampleBanner()
  sampleBannerDismissed.value = true
}

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Assignments', to: '/assignments', icon: ClipboardList },
  { label: 'Schedule', to: '/schedule', icon: CalendarDays },
  { label: 'Resources', to: '/resources', icon: FolderOpen },
  { label: 'Notes', to: '/notes', icon: FileText },
  { label: 'Courses', to: '/courses', icon: BookOpen },
]

const mobileItems = navItems.filter((item) =>
  ['/dashboard', '/assignments', '/schedule', '/courses'].includes(item.to),
)

const moreItems = [
  ...navItems.filter((item) => ['/resources', '/notes'].includes(item.to)),
  { label: 'Settings', to: '/settings', icon: Settings },
]

const quickActions = [
  {
    label: 'New assignment',
    to: { path: '/assignments', query: { create: '1' } },
    icon: ClipboardList,
  },
  { label: 'New task', to: { path: '/dashboard', query: { create: '1' } }, icon: NotebookPen },
  { label: 'New event', to: { path: '/schedule', query: { create: '1' } }, icon: CalendarDays },
  { label: 'New note', to: { path: '/notes', query: { create: '1' } }, icon: FileText },
  { label: 'Resource', to: { path: '/resources', query: { upload: '1' } }, icon: FolderOpen },
  { label: 'Add course', to: { path: '/courses', query: { create: '1' } }, icon: BookOpen },
]

const searchResults = computed(() => {
  const query = searchQuery.value.trim().toLocaleLowerCase()
  if (!query) return []

  return [
    ...localData.assignments
      .list()
      .filter((item) =>
        `${item.title} ${item.course} ${item.status}`.toLocaleLowerCase().includes(query),
      )
      .map((item) => ({
        label: item.title,
        category: `Assignment · ${item.course}`,
        to: { path: '/assignments', query: { assignment: String(item.id) } },
        icon: ClipboardList,
      })),
    ...localData.notes
      .list()
      .filter((item) => `${item.title} ${item.content}`.toLocaleLowerCase().includes(query))
      .map((item) => ({
        label: item.title,
        category: 'Note',
        to: { path: '/notes', query: { note: String(item.id) } },
        icon: FileText,
      })),
    ...localData.courses
      .list()
      .filter((item) => `${item.title} ${item.instructor}`.toLocaleLowerCase().includes(query))
      .map((item) => ({
        label: item.title,
        category: 'Course',
        to: { path: '/courses', query: { course: String(item.id) } },
        icon: BookOpen,
      })),
    ...localData.resources
      .list()
      .filter((item) => item.name.toLocaleLowerCase().includes(query))
      .map((item) => ({
        label: item.name,
        category: 'PDF resource',
        to: { path: '/resources', query: { file: String(item.id) } },
        icon: FolderOpen,
      })),
    ...localData.events
      .list()
      .filter((item) => item.title.toLocaleLowerCase().includes(query))
      .map((item) => ({
        label: item.title,
        category: `Schedule event${item.course ? ` · ${item.course}` : ''}`,
        to: { path: '/schedule', query: { date: item.start.slice(0, 10), view: 'day' } },
        icon: CalendarDays,
      })),
    ...localData.tasks
      .list()
      .filter((item) => item.text.toLocaleLowerCase().includes(query))
      .map((item) => ({ label: item.text, category: 'Task', to: '/dashboard', icon: NotebookPen })),
  ].slice(0, 7)
})

watch(
  () => route.path,
  () => {
    moreOpen.value = false
    quickAddOpen.value = false
    searchQuery.value = ''
  },
)

function confirmLogout() {
  if (confirm('Are you sure you want to log out?')) {
    moreOpen.value = false
    // TODO: clear auth session when authentication state is introduced.
    router.push('/login')
  }
}
</script>

<style scoped>
.app-sample-banner {
  display: flex;
  min-height: 2.5rem;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-4);
  border-bottom: 1px solid var(--color-accent-border);
  background: var(--color-accent-soft);
  color: var(--color-text-secondary);
  font-size: var(--text-small);
}

.app-sample-banner a {
  color: var(--color-accent);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 0.15em;
}

.app-sample-banner__dismiss {
  display: grid;
  width: 2rem;
  height: 2rem;
  place-items: center;
  margin-left: var(--space-2);
  border: 0;
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--color-text-secondary);
  cursor: pointer;
}

.app-sample-banner__dismiss:hover {
  background: var(--color-surface);
  color: var(--color-text);
}

.app-sample-banner__dismiss:focus-visible {
  outline: 3px solid var(--color-accent);
  outline-offset: 2px;
}

.app-sample-banner-enter-active,
.app-sample-banner-leave-active {
  transition:
    opacity var(--duration-fast) ease,
    transform var(--duration-fast) ease;
}

.app-sample-banner-enter-from,
.app-sample-banner-leave-to {
  opacity: 0;
  transform: translateY(-0.25rem);
}

@media (max-width: 48rem) {
  .app-sample-banner {
    justify-content: flex-start;
    padding-inline: var(--space-3);
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-sample-banner-enter-active,
  .app-sample-banner-leave-active {
    transition: none;
  }
}
</style>
