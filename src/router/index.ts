import { createRouter, createWebHistory } from 'vue-router'
import LoginPage from '@/views/LoginPage.vue'
import SignUpPage from '@/views/SignupPage.vue'
import DashboardButton from '@/views/DashboardButton.vue'
import Dashboard from '@/views/DashboardPage.vue'
import AssignmentPage from '@/views/AssignmentPage.vue'
import SchedulePage from '@/views/SchedulePage.vue'
import ResourcesPage from '@/views/ResourcesPage.vue' // ← import at the top
import NotesPage from '@/views/NotesPage.vue'
import CoursesPage from '@/views/CoursesPage.vue'
import SettingsPage from '@/views/SettingsPage.vue'
import LandingView from '@/views/LandingView.vue'

const routes = [
  { path: '/', component: LandingView },
  { path: '/signup', component: SignUpPage },
  { path: '/register', component: SignUpPage },
  { path: '/login', component: LoginPage },
  { path: '/dashboard', component: Dashboard },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: DashboardButton, // ← swap in the new page
  },
  {
    path: '/assignments',
    name: 'Assignments',
    component: AssignmentPage,
  },
  {
    path: '/schedule',
    name: 'Schedule',
    component: SchedulePage,
  },
  {
    path: '/resources',
    name: 'Resources',
    component: ResourcesPage,
  },
  {
    path: '/notes',
    name: 'Notes',
    component: NotesPage,
  },
  {
    path: '/courses',
    name: 'Courses',
    component: CoursesPage,
  },
  {
    path: '/settings',
    name: 'Settings',
    component: SettingsPage,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// The current login flow does not persist a signed-in session, so public landing
// routes stay unguarded. Add a redirect here when the app has a durable auth state.
export default router
