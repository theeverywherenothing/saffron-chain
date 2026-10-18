import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { gsap, prefersReducedMotion } from '../gsap'
import { useData, useDemo } from '../store/store'
import { KhatambandTile } from '../art/Khatamband'
import { shortHash } from '../domain/ledger'
import { eventLabels } from '../domain/ops'
import { fmtDateTime } from '../domain/selectors'
import { cx, SimulatedTag } from '../ui/primitives'
import { useChain } from './lib/hooks'

/** Live view of the simulated chain; new blocks drop in as business actions anchor events. */
export function LedgerDrawer() {
  const open = useDemo((s) => s.ledgerOpen)
  const setOpen = useDemo((s) => s.setLedgerOpen)
  const pulse = useDemo((s) => s.ledgerPulse)
  const data = useData()
  const chain = useChain()
  const listRef = useRef<HTMLOListElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const lastPulse = useRef(pulse)
  const eventsById = new Map(data.events.map((e) => [e.id, e]))
  const blocks = [...data.ledger].reverse().slice(0, 60)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    panelRef.current?.focus()
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  // Animate only the blocks that were just appended.
  useEffect(() => {
    if (pulse === lastPulse.current) return
    lastPulse.current = pulse
    if (!open || prefersReducedMotion() || !listRef.current) return
    const fresh = listRef.current.querySelectorAll('[data-fresh="true"]')
    gsap.fromTo(
      fresh,
      { y: -28, opacity: 0, rotate: -6 },
      { y: 0, opacity: 1, rotate: 0, duration: 0.6, stagger: 0.12, ease: 'back.out(1.6)' },
    )
    gsap.fromTo(listRef.current.querySelectorAll('.link-line'), { scaleY: 0 }, { scaleY: 1, duration: 0.4, delay: 0.3, transformOrigin: 'top' })
  }, [pulse, open])

  const freshCutoff = data.ledger.length - 3

  return (
    <>
      <div
        className={cx('fixed inset-0 z-40 bg-graphite-950/40 transition-opacity', open ? 'opacity-100' : 'pointer-events-none opacity-0')}
        onClick={() => setOpen(false)}
        aria-hidden
      />
      <aside
        ref={panelRef}
        tabIndex={-1}
        aria-label="Simulated ledger"
        aria-hidden={!open}
        className={cx(
          'khatamband fixed inset-y-0 right-0 z-50 flex w-[min(440px,94vw)] flex-col bg-graphite-900 text-graphite-200 shadow-2xl outline-none transition-transform duration-300',
          open ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <header className="flex items-start gap-3 border-b border-graphite-700 px-5 py-4">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl text-ivory-50">Ledger</h2>
              <SimulatedTag />
            </div>
            <p className="mt-1 text-xs text-graphite-400">
              {data.ledger.length} blocks. Each hash covers the previous hash and the event payload.
            </p>
            <p className={cx('mt-2 text-sm font-medium', chain.valid ? 'text-leaf-500' : 'text-stigma-400')}>
              {chain.valid ? 'Chain intact: every block re-hashes correctly' : `Chain broken at block #${chain.firstBad}`}
            </p>
          </div>
          <button onClick={() => setOpen(false)} aria-label="Close ledger" className="rounded p-1 text-graphite-400 hover:text-ivory-50">
            <X className="size-5" />
          </button>
        </header>
        <ol ref={listRef} className="flex-1 overflow-y-auto px-5 py-4">
          {blocks.map((b) => {
            const e = eventsById.get(b.eventId)
            const ok = chain.checks[b.index]?.valid
            return (
              <li key={b.index} data-fresh={b.index >= freshCutoff} className="relative pb-3">
                <div className={cx('flex gap-3 rounded-md border p-3', ok ? 'border-graphite-700 bg-graphite-800/80' : 'border-stigma-500/60 bg-burgundy-950/60')}>
                  <KhatambandTile className="size-10 shrink-0" broken={!ok} stroke={ok ? '#e9a23b' : '#8a8d96'} />
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-saffron-400">#{b.index}</span>
                      <span className="font-medium text-ivory-100">{e ? eventLabels[e.type] : 'Event'}</span>
                      {e && (
                        <Link to={`/app/record/${e.subjectId}`} onClick={() => setOpen(false)} className="truncate font-mono text-[11px] text-graphite-300 underline decoration-dotted">
                          {e.subjectId}
                        </Link>
                      )}
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-graphite-400">
                      hash <span className={ok ? 'text-graphite-200' : 'text-stigma-400'}>{shortHash(b.hash, 10)}</span>
                    </div>
                    <div className="font-mono text-[11px] text-graphite-400">prev {shortHash(b.prevHash, 10)}</div>
                    <div className="mt-0.5 text-[11px] text-graphite-400">{fmtDateTime(b.at)}</div>
                  </div>
                </div>
                {b.index > 0 && <span className="link-line absolute bottom-0 left-8 h-3 w-px bg-saffron-500/50" aria-hidden />}
              </li>
            )
          })}
        </ol>
        <footer className="border-t border-graphite-700 px-5 py-3 text-xs text-graphite-400">
          <Link to="/app/ledger" onClick={() => setOpen(false)} className="text-saffron-400 underline underline-offset-2">
            Open the full ledger
          </Link>{' '}
          to inspect payloads and run the tamper check.
        </footer>
      </aside>
    </>
  )
}
