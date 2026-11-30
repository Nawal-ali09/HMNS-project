import { mount, flushPromises } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import LandingView from '@/views/LandingView.vue'

function createLandingRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: LandingView },
      { path: '/register', component: { template: '<div />' } },
      { path: '/login', component: { template: '<div />' } },
      { path: '/dashboard', component: { template: '<div />' } },
    ],
  })
}

beforeEach(() => {
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: false }))
})

afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
  sessionStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.removeAttribute('data-accent')
  document.body.classList.remove('dark-mode')
})

describe('LandingView', () => {
  it('renders registration and sign-in calls to action for visitors', async () => {
    const router = createLandingRouter()
    await router.push('/')
    await router.isReady()
    const wrapper = mount(LandingView, { global: { plugins: [router] } })
    await flushPromises()

    expect(wrapper.text()).toContain('Your whole semester,')
    expect(wrapper.find('.landing-hero__actions a[href="/register"]').text()).toContain(
      'Get started',
    )
    expect(wrapper.find('.landing-hero__actions a[href="/login"]').text()).toContain('Sign in')
    expect(wrapper.find('.landing-nav__actions a[href="/register"]').exists()).toBe(true)
    expect(wrapper.find('.landing-footer nav a[href="/login"]').exists()).toBe(true)
    expect(wrapper.find('.landing-footer nav a[href="/register"]').text()).toContain('Get started')
    await wrapper.get('.landing-tour__caption button').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/register')
    wrapper.unmount()
  })

  it('routes all primary calls to action to the dashboard when a session marker exists', async () => {
    localStorage.setItem('hmns:session', 'active')
    const router = createLandingRouter()
    await router.push('/')
    await router.isReady()
    const wrapper = mount(LandingView, { global: { plugins: [router] } })
    await flushPromises()

    expect(wrapper.find('.landing-nav__actions a[href="/dashboard"]').text()).toContain(
      'Open dashboard',
    )
    expect(wrapper.find('.landing-hero__actions a[href="/dashboard"]').text()).toContain(
      'Open dashboard',
    )
    expect(wrapper.find('.landing-cta a[href="/dashboard"]').text()).toContain('Open dashboard')
    expect(wrapper.find('.landing-footer nav a[href="/dashboard"]').text()).toContain(
      'Open dashboard',
    )
    await wrapper.get('.landing-tour__caption button').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/dashboard')
    wrapper.unmount()
  })

  it('persists theme and accent choices using the app preference keys', async () => {
    const router = createLandingRouter()
    await router.push('/')
    await router.isReady()
    const wrapper = mount(LandingView, { global: { plugins: [router] } })
    await flushPromises()

    await wrapper.get('#themes button[aria-label="Navy accent"]').trigger('click')
    await wrapper.get('#themes .landing-segmented button:nth-child(2)').trigger('click')

    expect(localStorage.getItem('accentColor')).toBe('navy')
    expect(localStorage.getItem('theme')).toBe('dark')
    expect(document.documentElement.dataset.accent).toBe('navy')
    expect(document.documentElement.dataset.theme).toBe('dark')
    wrapper.unmount()
  })
})
