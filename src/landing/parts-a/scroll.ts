import { gsap, prefersReducedMotion } from '../../gsap'

/** Local copy of the landing's scroll helper, to avoid importing Landing.tsx from its own sections. */
export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (prefersReducedMotion()) {
    el.scrollIntoView()
    return
  }
  gsap.to(window, { duration: 0.9, scrollTo: { y: el, autoKill: true }, ease: 'power2.inOut' })
}
