import { useRef } from 'react'
import { gsap, useGSAP } from '../../gsap'
import { useData } from '../../store/store'
import { bizName } from '../../domain/ops'
import { childrenOf, eventsForBatch, grams, inr, reconcile } from '../../domain/selectors'
import { EvidenceBadge } from '../../ui/primitives'

const SAMPLE = 'SC-2025-014'

export default function Solution() {
  const root = useRef<HTMLElement>(null)
  const d = useData()
  const b = d.batches[SAMPLE]

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: '.sol-diagram', start: 'top 70%', once: true } })
        tl.from('.sol-record', { scale: 0.94, opacity: 0, duration: 0.6, ease: 'power2.out' })
          .from('.sol-link-h', { scaleX: 0, duration: 0.6, ease: 'power2.inOut', stagger: 0.05 }, '-=0.1')
          .from('.sol-link-v', { scaleY: 0, duration: 0.5, ease: 'power2.inOut' }, '<')
          .from('.sol-view', { opacity: 0, y: 10, duration: 0.5, stagger: 0.12 }, '-=0.2')
      })
    },
    { scope: root },
  )

  if (!b) return null
  const events = eventsForBatch(d, SAMPLE)
  const anchored = events.filter((e) => e.blockIndex !== undefined).length
  const pkgs = childrenOf(d, SAMPLE)
  const rec = reconcile(d, SAMPLE)
  const listings = Object.values(d.listings).filter((l) => d.packages[l.packageId]?.batchId === SAMPLE)
  const lowest = listings.length ? Math.min(...listings.map((l) => l.askingPerGram)) : 0
  const lossTotal = rec.losses

  return (
    <section id="solution" data-tone="dark" ref={root} className="relative bg-burgundy-900 py-28 text-ivory-100">
      <div className="mx-auto max-w-[1400px] px-5">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end">
          <h2 className="font-display text-[clamp(2.2rem,4vw,3.6rem)] font-medium leading-[1.05] text-ivory-50">
            One shared record, read three ways.
          </h2>
          <p className="max-w-xl text-lg leading-relaxed text-ivory-200/80">
            Instead of four disconnected papers, each participant adds to the same record. Traceability, inventory and the marketplace
            are not separate products. They are different views of that one record.
          </p>
        </div>

        <div className="sol-diagram mt-16 grid items-center gap-y-6 lg:grid-cols-[minmax(0,1fr)_4rem_minmax(0,1.15fr)_4rem_minmax(0,1fr)]">
          {/* Traceability */}
          <View
            title="Traceability"
            question="Who held it, and what happened at each step?"
            stat={`${events.length} events`}
            detail={`${anchored} anchored to the ledger, from registration in ${b.village} to ${pkgs.length} sealed packages.`}
            align="right"
          />
          <div className="sol-link-h hidden h-px origin-right bg-gradient-to-l from-saffron-500 to-stigma-500 lg:block" />

          {/* The shared record */}
          <div className="sol-record relative mx-auto w-full max-w-md bg-ivory-50 p-6 text-graphite-900 shadow-[0_30px_60px_-30px_rgba(0,0,0,.6)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-graphite-600">Shared record</p>
                <p className="font-mono text-lg font-semibold text-burgundy-900">{b.id}</p>
              </div>
              <EvidenceBadge level={b.evidence} grade={b.declaredGrade} />
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div>
                <dt className="text-graphite-600">Origin</dt>
                <dd className="font-medium">
                  {b.village}, {b.district}
                </dd>
              </div>
              <div>
                <dt className="text-graphite-600">Grower</dt>
                <dd className="font-medium">{bizName(d, b.growerId)}</dd>
              </div>
              <div>
                <dt className="text-graphite-600">Registered</dt>
                <dd className="num font-medium">{grams(b.initialGrams)}</dd>
              </div>
              <div>
                <dt className="text-graphite-600">Packages</dt>
                <dd className="font-mono text-[13px]">{pkgs.map((p) => p.id.replace('PKG-2025-014-', '…')).join('  ')}</dd>
              </div>
            </dl>
            <p className="mt-5 border-t border-graphite-200 pt-3 text-xs text-graphite-600">
              Demo data. Every view on this page reads from records like this one.
            </p>
          </div>

          <div className="sol-link-h hidden h-px origin-left bg-gradient-to-r from-saffron-500 to-stigma-500 lg:block" />
          <View
            title="Inventory"
            question="How much is left, and where did the rest go?"
            stat={`${grams(rec.opening)} in, ${grams(rec.closing)} left`}
            detail={`${lossTotal} g of transit shortfall recorded as a loss, ${grams(rec.splitOut)} sealed into packages. Every gram accounted for.`}
          />

          {/* Marketplace under the record */}
          <div className="hidden lg:col-start-3 lg:flex lg:justify-center">
            <div className="sol-link-v h-12 w-px origin-top bg-gradient-to-b from-saffron-500 to-stigma-500" />
          </div>
          <div className="lg:col-start-3">
            <View
              title="Marketplace"
              question="Who is selling it, at what price, with what proof?"
              stat={`${listings.length} listings linked`}
              detail={`From ${inr(lowest)}/g. A listing can never offer more than its package holds.`}
              center
            />
          </div>
        </div>

        <p className="mt-20 max-w-3xl border-l-2 border-saffron-500 pl-5 text-[15px] leading-relaxed text-ivory-200/85">
          A note on honesty: SaffronChain records who claimed what, when, and with which evidence. It cannot by itself prove that the
          saffron in a tin is genuine. That still depends on growers declaring honestly, graders testing properly and reviewers checking
          the documents. What the platform does is make every claim attributable and every change visible.
        </p>
      </div>
    </section>
  )
}

function View({ title, question, stat, detail, center, align }: { title: string; question: string; stat: string; detail: string; center?: boolean; align?: 'right' }) {
  return (
    <div className={`sol-view max-w-sm ${center ? 'mx-auto text-center' : align === 'right' ? 'mx-auto lg:ml-auto lg:mr-0 lg:text-right' : 'mx-auto lg:mx-0'}`}>
      <h3 className="font-display text-2xl text-saffron-400">{title}</h3>
      <p className="mt-1 text-ivory-100">{question}</p>
      <p className="num mt-3 text-sm font-semibold text-ivory-50">{stat}</p>
      <p className="mt-1 text-sm leading-relaxed text-ivory-200/70">{detail}</p>
    </div>
  )
}
