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
   * Finom, nem blokkoló belépési animációk a hajtás alatti [data-forge-reveal] elemekhez.
   */
  function useStaggerReveal(containerRef: Ref<HTMLElement | null>) {
    let revertFn: (() => void) | null = null

    onMounted(async () => {
      if (!containerRef.value || prefersReducedMotion()) return

      const targets = containerRef.value.querySelectorAll('[data-forge-reveal]')
      if (!targets || targets.length === 0) return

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
    })

    onUnmounted(() => {
      revertFn?.()
      revertFn = null
    })
  }

  return {
    prefersReducedMotion,
    useStaggerReveal,
  }
}
