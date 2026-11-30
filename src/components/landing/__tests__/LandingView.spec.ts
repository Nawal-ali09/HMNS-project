import { mount, flushPromises } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { describe, expect, it } from 'vitest'
import LandingView from '@/views/LandingView.vue'

describe('LandingView', () => {
  it('renders the landing page and links its primary CTAs to registration and sign in', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: LandingView },
        { path: '/register', component: { template: '<div />' } },
        { path: '/login', component: { template: '<div />' } },
        { path: '/dashboard', component: { template: '<div />' } },
      ],
    })
    await router.push('/')
    await router.isReady()
    const wrapper = mount(LandingView, { global: { plugins: [router] } })
    await flushPromises()

    expect(wrapper.text()).toContain('Your whole semester,')
    expect(wrapper.find('.landing-hero__actions a[href="/register"]').text()).toContain(
      'Get started',
    )
    expect(wrapper.find('.landing-hero__actions a[href="/login"]').text()).toContain('Sign in')
  })
})
