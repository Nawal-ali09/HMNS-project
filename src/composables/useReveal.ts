import { onBeforeUnmount, onMounted } from 'vue'

export function useReveal() {
  let revealObserver: IntersectionObserver | undefined
  let motionObserver: IntersectionObserver | undefined

  onMounted(() => {
    const revealItems = document.querySelectorAll<HTMLElement>('.landing-reveal')
    const motionItems = document.querySelectorAll<HTMLElement>('.landing-motion')
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

    if (reducedMotion || typeof window.IntersectionObserver === 'undefined') {
      revealItems.forEach((element) => element.classList.add('is-visible'))
      motionItems.forEach((element) => element.classList.add('is-inview'))
      return
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-visible')
          revealObserver?.unobserve(entry.target)
        })
      },
      { threshold: 0.12 },
    )
    motionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('is-inview', entry.isIntersecting)
        })
      },
      { threshold: 0.05 },
    )
    revealItems.forEach((element) => revealObserver?.observe(element))
    motionItems.forEach((element) => motionObserver?.observe(element))
  })

  onBeforeUnmount(() => {
    revealObserver?.disconnect()
    motionObserver?.disconnect()
  })
}
