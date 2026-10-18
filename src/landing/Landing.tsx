import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap, ScrollTrigger, useGSAP } from '../gsap'
import { landingSections, type SectionId } from './sections'
import { Wordmark } from '../art/Crocus'
import { cx } from '../ui/primitives'
import { useDemo } from '../store/store'
import Hero from './sections/Hero'
import Problem from './sections/Problem'
import Solution from './sections/Solution'
import Journey from './sections/Journey'
import Simulation from './sections/Simulation'
import LedgerScene from './sections/LedgerScene'
import Architecture from './sections/Architecture'
import Lineage from './sections/Lineage'
import DataExplorer from './sections/DataExplorer'
import MarketDemo from './sections/MarketDemo'
import Closing from './sections/Closing'

export function scrollToSection(id: SectionId) {
  const el = document.getElementById(id)
  if (!el) return
  gsap.to(window, { duration: 0.9, scrollTo: { y: el, autoKill: true }, ease: 'power2.inOut' })
}

export default function Landing() {
  const progressRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<SectionId>('top')
  const [onDark, setOnDark] = useState(true)
  const resetDemo = useDemo((s) => s.resetDemo)

  useGSAP(() => {
    gsap.to(progressRef.current, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
    })
    landingSections.forEach((s) => {
      ScrollTrigger.create({
        trigger: `#${s.id}`,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => {
          if (!self.isActive) return
          setActive(s.id)
          const el = document.getElementById(s.id)
          setOnDark(el?.dataset.tone === 'dark')
        },
      })
    })
  })

  // Sections render data-driven content; refresh trigger positions once fonts settle.
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [])

  return (
    <div className="relative">
      <header
        className={cx(
          'fixed inset-x-0 top-0 z-50 transition-colors duration-300',
          onDark ? 'bg-burgundy-950/70 text-ivory-100' : 'bg-ivory-100/85 text-graphite-900',
          'backdrop-blur-md',
        )}
      >
        <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-6 px-5">
          <button onClick={() => scrollToSection('top')} aria-label="Back to top">
            <Wordmark tone={onDark ? 'light' : 'dark'} />
          </button>
          <nav aria-label="Sections" className="hidden flex-1 items-center justify-center gap-1 lg:flex">
            {landingSections.slice(1).map((s) => (
              <button
                key={s.id}
                onClick={() => scrollToSection(s.id)}
                className={cx(
                  'rounded px-2.5 py-1 text-[13px] transition-colors',
                  active === s.id ? 'text-saffron-500' : 'opacity-70 hover:opacity-100',
                )}
                aria-current={active === s.id ? 'true' : undefined}
              >
                {s.nav}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <button onClick={resetDemo} className="hidden rounded px-2.5 py-1 text-[13px] opacity-70 hover:opacity-100 sm:block">
              Reset demo
            </button>
            <Link
              to="/app"
              className="rounded-md bg-saffron-500 px-3.5 py-1.5 text-[13px] font-semibold text-burgundy-950 hover:bg-saffron-400"
            >
              Open workspace
            </Link>
          </div>
        </div>
        <div ref={progressRef} className="h-[2px] origin-left scale-x-0 bg-gradient-to-r from-stigma-500 to-saffron-500" />
      </header>

      <main>
        <Hero />
        <Problem />
        <Solution />
        <Journey />
        <Simulation />
        <LedgerScene />
        <Architecture />
        <Lineage />
        <DataExplorer />
        <MarketDemo />
        <Closing />
      </main>
    </div>
  )
}
