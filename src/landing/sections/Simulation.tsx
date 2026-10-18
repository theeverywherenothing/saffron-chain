import { useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Check, RotateCcw } from 'lucide-react'
import { animate, stagger } from 'animejs'
import { gsap, prefersReducedMotion, useGSAP } from '../../gsap'
import { useData, useDemo } from '../../store/store'
import { DEMO_BATCH, DEMO_PACKAGES, demoProgress, demoSteps } from '../../domain/seed'
import { bizName } from '../../domain/ops'
import { verifyChain } from '../../domain/ledger'
import { eventsForBatch, grams } from '../../domain/selectors'
import { Button, DemoTag, EvidenceBadge, StatusPill, cx } from '../../ui/primitives'
import { EventRow } from '../parts-a/EventInspector'

const route = [
  { id: 'BIZ-F01', role: 'Farmer' },
  { id: 'BIZ-C01', role: 'Collector' },
  { id: 'BIZ-P01', role: 'Processor' },
  { id: 'BIZ-R01', role: 'Retailer' },
  { id: 'BIZ-B01', role: 'Buyer' },
]

export default function Simulation() {
  const root = useRef<HTMLElement>(null)
  const d = useData()
  const runDemoStep = useDemo((s) => s.runDemoStep)
  const resetDemo = useDemo((s) => s.resetDemo)

  const progress = demoProgress(d)
  const step = demoSteps[progress]
  const batch = d.batches[DEMO_BATCH]
  const pkgs = DEMO_PACKAGES.map((id) => d.packages[id]).filter(Boolean)
  const sold = Object.values(d.orders)
    .filter((o) => o.listingId === 'LST-DEMO')
    .reduce((a, o) => a + o.grams, 0)
  const held = (batch?.grams ?? 0) + pkgs.reduce((a, p) => a + p.grams, 0)
  const focus = pkgs[0] ?? batch
  const custodian = focus?.custodianId
  const custodyIdx = Math.max(0, route.findIndex((r) => r.id === custodian))
  const events = useMemo(() => (batch ? eventsForBatch(d, DEMO_BATCH).slice().reverse() : []), [d, batch])
  const checks = useMemo(() => verifyChain(d.ledger), [d.ledger])
  const anchored = events.filter((e) => e.blockIndex !== undefined).length

  // --- quantity counter (anime.js) ---
  const qtyRef = useRef<HTMLSpanElement>(null)
  const shownQty = useRef(held)
  useEffect(() => {
    const el = qtyRef.current
    if (!el) return
    const from = shownQty.current
    shownQty.current = held
    if (from === held || prefersReducedMotion()) {
      el.textContent = held.toLocaleString('en-IN')
      return
    }
    const o = { v: from }
    const a = animate(o, {
      v: held,
      duration: 900,
      ease: 'outExpo',
      onUpdate: () => {
        el.textContent = Math.round(o.v).toLocaleString('en-IN')
      },
    })
    return () => {
      a.pause()
      el.textContent = held.toLocaleString('en-IN')
    }
  }, [held])

  // --- new events slide into the timeline (anime.js) ---
  const seen = useRef<Set<string> | null>(null)
  const listRef = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const ids = events.map((e) => e.id)
    if (!seen.current) {
      seen.current = new Set(ids)
      return
    }
    const fresh = ids.filter((id) => !seen.current!.has(id))
    seen.current = new Set(ids)
    if (!fresh.length || !listRef.current || prefersReducedMotion()) return
    const rows = fresh
      .map((id) => listRef.current!.querySelector<HTMLElement>(`[data-id="${id}"]`))
      .filter((x): x is HTMLElement => !!x)
    animate(rows, {
      opacity: [0, 1],
      translateX: [-16, 0],
      backgroundColor: ['rgba(233,162,59,.28)', 'rgba(233,162,59,0)'],
      duration: 1100,
      delay: stagger(120, { reversed: true }),
      ease: 'outQuart',
    })
  }, [events])

  // --- custody chip slides along the route; package nodes branch out when the batch splits (GSAP) ---
  const firstCustody = useRef(true)
  useGSAP(
    () => {
      const pct = (custodyIdx / (route.length - 1)) * 100
      gsap.to('.sim-chip', {
        left: `${pct}%`,
        duration: firstCustody.current || prefersReducedMotion() ? 0 : 0.9,
        ease: 'power2.inOut',
      })
      firstCustody.current = false
    },
    { scope: root, dependencies: [custodyIdx] },
  )

  const hadPkgs = useRef(pkgs.length > 0)
  useGSAP(
    () => {
      const now = pkgs.length > 0
      if (now && !hadPkgs.current && !prefersReducedMotion()) {
        gsap
          .timeline()
          .from('.split-edge', { drawSVG: 0, duration: 0.7, ease: 'power2.inOut', stagger: 0.1 })
          .from('.split-node', { scale: 0, opacity: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(1.8)', stagger: 0.1 }, '-=0.3')
      }
      hadPkgs.current = now
    },
    { scope: root, dependencies: [pkgs.length] },
  )

  return (
    <section id="simulation" ref={root} className="relative bg-ivory-50 py-28 text-graphite-900">
      <div className="mx-auto max-w-[1400px] px-5">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end">
          <h2 className="font-display text-[clamp(2.2rem,4vw,3.6rem)] font-medium leading-[1.05] text-burgundy-900">
            Run one batch through the whole chain.
          </h2>
          <p className="max-w-xl text-lg leading-relaxed text-graphite-700">
            <span className="font-mono text-[0.95em] text-burgundy-800">{DEMO_BATCH}</span> is a live record in this browser. Each step
            calls the same rules the workspace uses, so whatever you change here shows up there too.
          </p>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          {/* Stepper */}
          <div>
            <ol className="relative">
              {demoSteps.map((s, i) => {
                const done = i < progress
                const current = i === progress
                return (
                  <li key={s.key} className="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-3 pb-1">
                    {i < demoSteps.length - 1 && (
                      <span
                        aria-hidden
                        className={cx('absolute left-[0.95rem] top-8 bottom-0 w-px', done ? 'bg-burgundy-800' : 'bg-graphite-200')}
                      />
                    )}
                    <span
                      className={cx(
                        'num relative z-10 mt-1 flex size-8 items-center justify-center rounded-full text-[13px] font-semibold',
                        done && 'bg-burgundy-800 text-ivory-50',
                        current && 'bg-saffron-500 text-burgundy-950 ring-4 ring-saffron-200',
                        !done && !current && 'border border-graphite-300 bg-ivory-50 text-graphite-400',
                      )}
                    >
                      {done ? <Check className="size-4" aria-label="Done" /> : i + 1}
                    </span>
                    <div className={cx('pb-4 pt-1.5', current && 'pb-6')}>
                      <p className={cx('font-medium', !done && !current && 'text-graphite-400', done && 'text-graphite-700')}>{s.label}</p>
                      <p className={cx('text-xs', current ? 'text-graphite-600' : 'text-graphite-400')}>{bizName(d, s.actor)}</p>
                      {current && <p className="mt-2 text-[15px] leading-relaxed text-graphite-800">{s.explains}</p>}
                    </div>
                  </li>
                )
              })}
            </ol>
            <div className="mt-4 flex flex-wrap gap-3 pl-11">
              <Button size="lg" onClick={() => runDemoStep()} disabled={!step}>
                {step ? step.label : 'Walkthrough complete'}
              </Button>
              <Button size="lg" variant="secondary" onClick={resetDemo} className="text-graphite-800">
                <RotateCcw className="size-4" aria-hidden />
                Reset demo
              </Button>
            </div>
          </div>

          {/* Live record */}
          <div className="min-w-0 bg-white/70 p-5 ring-1 ring-graphite-200 sm:p-7">
            {!batch ? (
              <div className="flex min-h-[26rem] flex-col items-center justify-center border border-dashed border-graphite-300 px-6 text-center">
                <p className="font-display text-2xl text-burgundy-900">No record yet</p>
                <p className="mt-2 max-w-sm text-graphite-600">
                  Run the first step to register {DEMO_BATCH}: 1,000 g from Pampore with a declared grade.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-lg font-semibold text-burgundy-900">{DEMO_BATCH}</span>
                      <StatusPill status={batch.status} />
                      <DemoTag />
                    </div>
                    <p className="mt-1 text-sm text-graphite-600">
                      {batch.village}, {batch.district}. Harvested {batch.harvestDate}
                    </p>
                  </div>
                  <EvidenceBadge level={batch.evidence} grade={batch.declaredGrade} />
                </div>

                <div className="mt-6 grid gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-end">
                  <div>
                    <p className="text-sm text-graphite-600">Held across the lineage</p>
                    <p className="font-display text-5xl leading-none text-burgundy-900">
                      <span ref={qtyRef} className="num">
                        {held.toLocaleString('en-IN')}
                      </span>
                      <span className="ml-1 text-2xl">g</span>
                    </p>
                  </div>
                  <p className="num text-sm text-graphite-700">
                    {grams(batch.initialGrams)} registered
                    {sold > 0 && <> − {sold} g sold</>} = {grams(held)} held
                    {pkgs.length > 0 && <> in {pkgs.length} packages</>}
                  </p>
                </div>

                {/* Custody route */}
                <div className="mt-8">
                  <p className="mb-3 text-sm text-graphite-600">
                    Current custodian:{' '}
                    <span className="font-medium text-graphite-900">{custodian ? bizName(d, custodian) : 'none'}</span>
                    {focus && 'status' in focus && focus.status === 'in-transit' && <span className="ml-2 text-crocus-700">(in transit)</span>}
                  </p>
                  <div className="relative mx-4 h-16">
                    <div className="absolute inset-x-0 top-3 h-px bg-graphite-300" />
                    <div
                      className="absolute left-0 top-3 h-px bg-burgundy-800 transition-[width] duration-700"
                      style={{ width: `${(custodyIdx / (route.length - 1)) * 100}%` }}
                    />
                    {route.map((r, i) => (
                      <div
                        key={r.id}
                        className="absolute top-0 -translate-x-1/2 text-center"
                        style={{ left: `${(i / (route.length - 1)) * 100}%` }}
                      >
                        <span
                          className={cx(
                            'mx-auto block size-6 rotate-45 border-2',
                            i <= custodyIdx ? 'border-burgundy-800 bg-ivory-50' : 'border-graphite-300 bg-ivory-50',
                            r.id === 'BIZ-B01' && sold > 0 && 'border-saffron-500 bg-saffron-100',
                          )}
                        />
                        <span className="mt-2 block whitespace-nowrap text-[11px] text-graphite-600 sm:text-xs">{r.role}</span>
                      </div>
                    ))}
                    <span
                      className="sim-chip absolute top-[0.35rem] z-10 block size-3.5 -translate-x-1/2 rounded-full bg-stigma-500 ring-4 ring-stigma-500/20"
                      aria-hidden
                    />
                  </div>
                </div>

                {/* Lineage */}
                <div className="mt-6">
                  <p className="mb-2 text-sm text-graphite-600">Lineage</p>
                  <svg viewBox="0 0 560 150" className="h-auto w-full max-w-xl" role="img" aria-label="Batch to package lineage">
                    {pkgs.length > 0 && (
                      <g fill="none" stroke="#5a1220" strokeWidth="1.6">
                        <path className="split-edge" d="M150 75 C 220 75, 230 32, 300 32" />
                        <path className="split-edge" d="M150 75 C 220 75, 230 118, 300 118" />
                      </g>
                    )}
                    <g>
                      <rect x="6" y="52" width="144" height="46" rx="3" fill={pkgs.length ? '#f6efe2' : '#5a1220'} stroke="#5a1220" />
                      <text x="78" y="72" textAnchor="middle" fontSize="13" fontFamily="var(--font-mono)" fill={pkgs.length ? '#5a1220' : '#fbf7ef'}>
                        {DEMO_BATCH}
                      </text>
                      <text x="78" y="89" textAnchor="middle" fontSize="12" fill={pkgs.length ? '#4a4d56' : '#f8deb0'}>
                        {pkgs.length ? `${batch.initialGrams} g, split` : `${batch.grams} g`}
                      </text>
                    </g>
                    {pkgs.length === 0 && (
                      <text x="300" y="80" fontSize="13" fill="#8a8d96">
                        Packages branch out here when the batch is split
                      </text>
                    )}
                    {pkgs.map((p, i) => (
                      <g key={p.id} className="split-node">
                        <rect x="300" y={i ? 96 : 10} width="250" height="44" rx="3" fill={i === 0 ? '#5a1220' : '#fbf7ef'} stroke="#5a1220" />
                        <text x="314" y={i ? 115 : 29} fontSize="13" fontFamily="var(--font-mono)" fill={i === 0 ? '#fbf7ef' : '#5a1220'}>
                          {p.id}
                        </text>
                        <text x="314" y={i ? 131 : 45} fontSize="12" fill={i === 0 ? '#f8deb0' : '#4a4d56'}>
                          {p.grams} g, {bizName(d, p.custodianId)}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>

                {/* Events */}
                <div className="mt-6">
                  <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm text-graphite-600">
                      Event history: {events.length} {events.length === 1 ? 'event' : 'events'}, {anchored} anchored
                    </p>
                    <p className="text-xs text-graphite-400">Select an event to inspect it</p>
                  </div>
                  <ol ref={listRef} className="max-h-[26rem] overflow-y-auto border-t border-graphite-200 pr-1">
                    {events.map((e) => (
                      <EventRow key={e.id} e={e} d={d} checks={checks} />
                    ))}
                  </ol>
                </div>

                <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-graphite-200 pt-4 text-sm">
                  <Link to="/app" className="font-medium text-burgundy-800 underline underline-offset-4 hover:text-burgundy-600">
                    See it in the workspace
                  </Link>
                  <Link
                    to={`/verify/${pkgs[0]?.id ?? DEMO_BATCH}`}
                    className="font-medium text-burgundy-800 underline underline-offset-4 hover:text-burgundy-600"
                  >
                    Open the verification page for {pkgs[0]?.id ?? DEMO_BATCH}
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
