<template>
  <div v-if="isPublicPage" class="public-shell">
    <slot />
  </div>

  <div v-else class="app-shell" :class="{ 'app-shell--collapsed': sidebarCollapsed }">
    <aside class="app-sidebar" aria-label="Main navigation">
      <RouterLink class="app-brand" to="/dashboard" aria-label="HMNS Learning Organizer home">
        <img src="/Admin Logo.png" alt="" class="app-brand__mark" />
        <span class="app-brand__copy">
          <strong>HMNS</strong>
          <small>Learning organizer</small>
        </span>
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
          <AppAvatar name="Student" />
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
import { computed, nextTick, onMounted, ref, watch } from 'vue'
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
import { localData } from '@/services/localData'

const route = useRoute()
const router = useRouter()
const isPublicPage = computed(() => ['/login', '/signup'].includes(route.path))
const sidebarCollapsed = ref(false)
const moreOpen = ref(false)
const quickAddOpen = ref(false)
const searchQuery = ref('')
const mobileSearchOpen = ref(false)
const mobileSearchContainer = ref<HTMLElement | null>(null)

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
  root.dataset.theme = savedTheme === 'dark' ? 'dark' : 'light'
  document.body.classList.toggle('dark-mode', savedTheme === 'dark')
  const savedAccent = localStorage.getItem('accentColor')
  root.dataset.accent = savedAccent === 'navy' || savedAccent === 'gold' ? savedAccent : 'blue'
})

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

const moreItems = navItems.filter((item) => ['/resources', '/notes'].includes(item.to))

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
        to: '/assignments',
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
