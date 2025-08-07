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
import SettingsPage from '@/views/SetttingsPage.vue'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/signup', component: SignUpPage },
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
  { path: '/', redirect: '/login' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
