import { createRouter, createWebHistory } from 'vue-router'
import LandingView from '@/views/LandingView.vue'

const routes = [
  { path: '/', component: LandingView },
  { path: '/signup', component: () => import('@/views/SignupPage.vue') },
  { path: '/register', component: () => import('@/views/SignupPage.vue') },
  { path: '/login', component: () => import('@/views/LoginPage.vue') },
  { path: '/dashboard', name: 'Dashboard', component: () => import('@/views/DashboardPage.vue') },
  {
    path: '/assignments',
    name: 'Assignments',
    component: () => import('@/views/AssignmentPage.vue'),
  },
  {
    path: '/schedule',
    name: 'Schedule',
    component: () => import('@/views/SchedulePage.vue'),
  },
  {
    path: '/resources',
    name: 'Resources',
    component: () => import('@/views/ResourcesPage.vue'),
  },
  {
    path: '/notes',
    name: 'Notes',
    component: () => import('@/views/NotesPage.vue'),
  },
  {
    path: '/courses',
    name: 'Courses',
    component: () => import('@/views/CoursesPage.vue'),
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/views/SettingsPage.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// The current login flow does not persist a signed-in session, so public landing
// routes stay unguarded. Add a redirect here when the app has a durable auth state.
export default router
