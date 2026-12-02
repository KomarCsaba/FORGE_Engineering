/**
 * SSR-kompatibilis, precíz és mechanikus karakterű GSAP animációs segédcomposable.
 * Tiszteletben tartja a prefers-reduced-motion beállítást, és komponenslebontáskor takarít.
 */

import gsap from 'gsap'
import type { Ref } from 'vue'

export function useForgeMotion() {
  function prefersReducedMotion(): boolean {
    if (import.meta.server) return true
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  /**
   * Határozott, lineáris belépési animációk a megadott gyökérelem belsejében lévő [data-forge-reveal] elemekhez.
   */
  function useStaggerReveal(containerRef: Ref<HTMLElement | null>) {
    let ctx: gsap.Context | null = null

    onMounted(() => {
      if (!containerRef.value || prefersReducedMotion()) return

      ctx = gsap.context(() => {
        const targets = containerRef.value?.querySelectorAll('[data-forge-reveal]')
        if (!targets || targets.length === 0) return

        gsap.from(targets, {
          y: 18,
          opacity: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        })
      }, containerRef.value)
    })

    onUnmounted(() => {
      ctx?.revert()
      ctx = null
    })
  }

  return {
    prefersReducedMotion,
    useStaggerReveal,
  }
}
