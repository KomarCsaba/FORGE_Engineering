/**
 * SSR-kompatibilis, precíz és mechanikus karakterű GSAP animációs segédcomposable.
 * Dinamikusan tölti be a GSAP-ot onMounted-ban, így nem terheli a kezdeti JS-csomagot,
 * és tiszteletben tartja a prefers-reduced-motion beállítást.
 */

import type { Ref } from 'vue'

export function useForgeMotion() {
  function prefersReducedMotion(): boolean {
    if (import.meta.server) return true
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  /**
   * Finom, nem blokkoló belépési animációk a [data-forge-reveal] elemekhez.
   * A GSAP-ot csak akkor tölti be, amikor az adott konténer a nézőmezőbe ér.
   */
  function useStaggerReveal(containerRef: Ref<HTMLElement | null>) {
    let revertFn: (() => void) | null = null
    let observer: IntersectionObserver | null = null
    let triggered = false

    async function runAnimation() {
      if (triggered || !containerRef.value || prefersReducedMotion()) return
      const targets = containerRef.value.querySelectorAll('[data-forge-reveal]')
      if (!targets || targets.length === 0) return

      triggered = true
      const { default: gsap } = await import('gsap')
      if (!containerRef.value) return

      const ctx = gsap.context(() => {
        gsap.from(targets, {
          y: 12,
          duration: 0.35,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform',
        })
      }, containerRef.value)

      revertFn = () => ctx.revert()
    }

    onMounted(() => {
      if (!containerRef.value || prefersReducedMotion()) return
      const targets = containerRef.value.querySelectorAll('[data-forge-reveal]')
      if (!targets || targets.length === 0) return

      if (typeof IntersectionObserver === 'undefined') {
        void runAnimation()
        return
      }

      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer?.disconnect()
            observer = null
            void runAnimation()
          }
        },
        { rootMargin: '80px 0px' },
      )
      observer.observe(containerRef.value)
    })

    onUnmounted(() => {
      observer?.disconnect()
      observer = null
      revertFn?.()
      revertFn = null
    })
  }

  return {
    prefersReducedMotion,
    useStaggerReveal,
  }
}
