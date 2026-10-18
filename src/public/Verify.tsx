import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, ChevronDown, Search, ShieldCheck, ShieldX } from 'lucide-react'
import { useDemo, useData } from '../store/store'
import { eventLabels, getUnit } from '../domain/ops'
import type { DemoData } from '../domain/ops'
import { anchorState, chainStatus, childrenOf, fmtDate, fmtDateTime, grams, historyFor, lineage } from '../domain/selectors'
import type { TraceEvent, Unit } from '../domain/types'
import { Button, cx, DemoTag, EvidenceBadge, Field, Hash, IdChip, inputCls, Pill, Qr, SimulatedTag, StatusPill } from '../ui/primitives'
import { gsap, prefersReducedMotion, useGSAP } from '../gsap'
import { DEMO_PACKAGES } from '../domain/seed'

export default function Verify() {
  const { id } = useParams()
  const d = useData()
  const unit = id ? getUnit(d, id.trim().toUpperCase()) ?? getUnit(d, id) : undefined

  if (!id) return <Lookup />
  if (!unit) return <Lookup notFound={id} />
  return <Record unit={unit} />
}

function Lookup({ notFound }: { notFound?: string }) {
  const d = useData()
  const navigate = useNavigate()
  const [q, setQ] = useState(notFound ?? '')
  const examples = [
    ...(d.packages[DEMO_PACKAGES[0]] ? [DEMO_PACKAGES[0]] : []),
    'PKG-2025-014-B1',
    'PKG-2025-021-A',
    'PKG-2025-033-A',
    'SC-2025-014',
  ].filter((x) => getUnit(d, x))

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:py-20">
      <h1 className="font-display text-4xl leading-tight text-burgundy-900 sm:text-5xl">Verify a package</h1>
      <p className="mt-3 text-graphite-700">
        Scan the QR code on the pack or type its ID to see where it came from, who held it, and what evidence backs its grade.
      </p>
      {notFound && (
        <p role="alert" className="mt-6 rounded-md bg-burgundy-100 px-4 py-3 text-sm text-burgundy-900">
          No record matches <span className="font-mono">{notFound}</span>. Check the ID on the label: package IDs start with PKG- and batch IDs
          with SC-. If the code on a real pack doesn't resolve, treat the claim with caution and report it to the seller.
        </p>
      )}
      <form
        className="mt-6 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (q.trim()) navigate(`/verify/${q.trim().toUpperCase()}`)
        }}
      >
        <label className="relative flex-1">
          <span className="sr-only">Batch or package ID</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-graphite-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="PKG-2025-014-B1" className={cx(inputCls, 'h-12 w-full pl-9 font-mono')} />
        </label>
        <Button type="submit" size="lg">
          Look up
        </Button>
      </form>
      <div className="mt-8">
        <p className="text-sm text-graphite-600">Try a demo record</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {examples.map((x) => (
            <li key={x}>
              <Link to={`/verify/${x}`} className="inline-block rounded-full border border-graphite-300 px-3 py-1 font-mono text-xs hover:border-burgundy-700 hover:text-burgundy-800">
                {x}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Record({ unit }: { unit: Unit }) {
  const d = useData()
  const chain = lineage(d, unit.id)
  const batch = chain[0].kind === 'batch' ? chain[0] : undefined
  const status = chainStatus(d)
  const history = historyFor(d, unit.id)
  const anchoredEvents = history.filter((e) => e.blockIndex !== undefined)
  const broken = anchoredEvents.filter((e) => anchorState(d, e, status.checks) === 'broken')
  const quality = batch ? d.quality.filter((q) => q.batchId === batch.id) : []
  const custodian = d.businesses[unit.custodianId]
  const listing = Object.values(d.listings).find((l) => l.packageId === unit.id && l.status === 'active')

  if (!batch) return <Lookup notFound={unit.id} />
  const grower = d.businesses[batch.growerId]

  return (
    <div className="pb-10">
      {/* identity */}
      <section className="bg-burgundy-900 text-ivory-100">
        <div className="khatamband">
          <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:px-6 sm:py-10">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <DemoTag className="border-saffron-400/60 text-saffron-400" />
                <StatusPill status={unit.status} />
              </div>
              <p className="mt-3 text-sm text-ivory-300">{unit.kind === 'package' ? 'Package record' : 'Source batch record'}</p>
              <h1 className="mt-1 break-all font-mono text-2xl font-semibold tracking-tight text-ivory-50 sm:text-3xl">{unit.id}</h1>
              <p className="mt-2 font-display text-xl italic text-saffron-200">
                {batch.declaredGrade} saffron from {batch.village}, {batch.district}
              </p>
              <div className="mt-3 inline-flex rounded-full bg-ivory-50 p-0.5">
                <EvidenceBadge level={batch.evidence} grade={batch.declaredGrade} />
              </div>
            </div>
            {unit.kind === 'package' && (
              <div className="self-start rounded-md bg-ivory-50 p-2 sm:self-auto">
                <Qr id={unit.id} size={120} />
              </div>
            )}
          </div>
        </div>
      </section>

      <IntegrityBanner total={anchoredEvents.length} broken={broken.length} firstBad={status.firstBad} />

      <div className="mx-auto grid max-w-5xl gap-10 px-4 pt-8 sm:px-6 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-10">
          {/* facts */}
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm sm:grid-cols-3">
            <Fact label="Origin" value={`${batch.village}, ${batch.district}`} />
            <Fact label="Harvested" value={fmtDate(batch.harvestDate)} />
            <Fact label="Grower" value={grower?.name ?? batch.growerId} />
            {unit.kind === 'package' ? (
              <>
                <Fact label="Net weight sealed" value={grams(unit.netGrams)} />
                <Fact label="Packaging" value={unit.packagingType} />
                <Fact label="Packed on" value={fmtDate(unit.packagedAt)} />
              </>
            ) : (
              <>
                <Fact label="Registered weight" value={grams(batch.initialGrams)} />
                <Fact label="Now held in this record" value={grams(batch.grams)} />
                <Fact label="Registered on" value={fmtDate(batch.createdAt)} />
              </>
            )}
            <Fact label="Current custodian" value={custodian?.name ?? unit.custodianId} />
            <Fact label="Remaining in this record" value={grams(unit.grams)} />
          </dl>

          <Timeline unit={unit} history={history} checks={status.checks} />
        </div>

        <aside className="space-y-8">
          <LineageThread d={d} chain={chain} />

          <section>
            <h2 className="font-display text-2xl text-burgundy-900">Quality evidence</h2>
            <GradeLadder level={batch.evidence} />
            {quality.length === 0 ? (
              <p className="mt-3 text-sm text-graphite-700">No grading has been recorded. The grade above is what the grower declared.</p>
            ) : (
              <ul className="mt-3 space-y-3 text-sm">
                {quality.map((q) => (
                  <li key={q.id} className="rounded-md bg-ivory-50 p-3 ring-1 ring-ivory-300">
                    <EvidenceBadge level={q.level} grade={q.grade} />
                    <p className="mt-1.5 text-graphite-700">{q.method}</p>
                    {q.lab && <p className="text-graphite-700">Lab: {q.lab}</p>}
                    {q.crocin && (
                      <p className="num mt-1 text-xs text-graphite-600">
                        Crocin {q.crocin}, safranal {q.safranal}, picrocrocin {q.picrocrocin}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-graphite-600">
                      Recorded by {d.businesses[q.recordedBy]?.name}, {fmtDate(q.at)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            {batch.documents.length > 0 && (
              <>
                <h3 className="mt-5 text-sm font-medium">Supporting documents</h3>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {batch.documents.map((doc) => (
                    <li key={doc.id} className="flex items-center justify-between gap-3">
                      <span className="truncate text-graphite-800">{doc.name}</span>
                      <Hash value={doc.hash} n={6} className="text-graphite-600" />
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-graphite-600">Hashes fingerprint the files. The files themselves stay private with the participants.</p>
              </>
            )}
          </section>

          {listing && (
            <section className="rounded-md bg-saffron-100 p-4 text-sm">
              <p className="font-medium text-burgundy-900">This package is on sale</p>
              <p className="mt-1 text-graphite-700">{listing.title}</p>
              <Link to={`/market/${listing.id}`} className="mt-2 inline-block text-burgundy-700 underline underline-offset-2">
                View listing
              </Link>
            </section>
          )}

          <ReportDiscrepancy id={unit.id} />
        </aside>
      </div>
    </div>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-graphite-600">{label}</dt>
      <dd className="mt-0.5 font-medium text-graphite-900">{value}</dd>
    </div>
  )
}

function IntegrityBanner({ total, broken, firstBad }: { total: number; broken: number; firstBad?: number }) {
  if (broken > 0) {
    return (
      <div role="alert" className="bg-stigma-600 text-ivory-50">
        <div className="mx-auto flex max-w-5xl items-start gap-3 px-4 py-3 text-sm sm:px-6">
          <ShieldX className="mt-0.5 size-5 shrink-0" />
          <p>
            <strong>Integrity check failed.</strong> {broken} of this record's {total} ledger entries no longer match their hashes; the chain
            breaks at block #{firstBad}. Someone has altered stored history. Treat this record as untrustworthy until it is investigated.
          </p>
        </div>
      </div>
    )
  }
  return (
    <div className="bg-leaf-100 text-leaf-600">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-sm sm:px-6">
        <ShieldCheck className="size-5 shrink-0" />
        <p>
          <strong>History intact.</strong> All {total} anchored events match the simulated ledger.
        </p>
        <SimulatedTag />
        <p className="w-full text-xs text-leaf-600/90 sm:ml-8">
          This shows the records were not altered after they were written. It does not prove the saffron itself is genuine; that rests on the
          evidence below.
        </p>
      </div>
    </div>
  )
}

/** Declared → reviewed → lab verified, with the current level highlighted. */
function GradeLadder({ level }: { level: 'declared' | 'reviewed' | 'lab-verified' }) {
  const steps = [
    { v: 'declared', label: 'Declared', note: 'claimed by the grower or seller' },
    { v: 'reviewed', label: 'Reviewed', note: 'checked by a grader against a reference set' },
    { v: 'lab-verified', label: 'Lab verified', note: 'backed by a laboratory report' },
  ] as const
  const at = steps.findIndex((s) => s.v === level)
  return (
    <ol className="mt-3 space-y-1.5 text-sm">
      {steps.map((s, i) => (
        <li key={s.v} className={cx('flex items-start gap-2', i > at && 'text-graphite-400')}>
          <span
            aria-hidden
            className={cx('mt-1.5 size-2.5 shrink-0 rotate-45', i <= at ? 'bg-saffron-500' : 'border border-graphite-300')}
          />
          <span>
            <span className={cx(i === at && 'font-semibold text-burgundy-900')}>{s.label}</span>
            <span className={i > at ? '' : 'text-graphite-600'}>, {s.note}</span>
            {i === at && <span className="sr-only"> (current level)</span>}
          </span>
        </li>
      ))}
    </ol>
  )
}

function LineageThread({ d, chain }: { d: DemoData; chain: Unit[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const current = chain[chain.length - 1]
  const children = childrenOf(d, current.id)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.from('.thread-seg', { scaleY: 0, transformOrigin: 'top', duration: 0.5, stagger: 0.25, ease: 'power2.out' })
      gsap.from('.thread-node', { scale: 0, duration: 0.3, stagger: 0.25, ease: 'back.out(2)' })
    },
    { scope: ref, dependencies: [current.id], revertOnUpdate: true },
  )

  return (
    <section ref={ref}>
      <h2 className="font-display text-2xl text-burgundy-900">Lineage</h2>
      <p className="mt-1 text-sm text-graphite-700">Every package points back to the batch it was split from.</p>
      <ol className="mt-4">
        {chain.map((u, i) => {
          const isCurrent = i === chain.length - 1
          const parent = chain[i - 1]
          const siblings = parent ? childrenOf(d, parent.id).filter((s) => s.id !== u.id) : []
          return (
            <li key={u.id} className="relative pb-5 pl-7 last:pb-0">
              {(i < chain.length - 1 || children.length > 0) && (
                <span className="thread-seg absolute left-[7px] top-4 h-full w-0.5 bg-stigma-500" aria-hidden />
              )}
              <span
                className={cx(
                  'thread-node absolute left-0 top-1 size-4 rotate-45 border-2 border-stigma-500',
                  isCurrent ? 'bg-stigma-500' : 'bg-ivory-100',
                )}
                aria-hidden
              />
              <p className="text-sm">
                {isCurrent ? <span className="font-mono text-[12px] font-semibold">{u.id}</span> : <IdChip id={u.id} />}{' '}
                <span className="text-graphite-600">{u.kind === 'batch' ? `source batch, ${grams(u.initialGrams)}` : `${grams(u.netGrams)} package`}</span>
                {isCurrent && <Pill t="gold" className="ml-1">this record</Pill>}
              </p>
              {siblings.length > 0 && (
                <p className="mt-1 text-xs text-graphite-600">
                  Split alongside{' '}
                  {siblings.map((s, n) => (
                    <span key={s.id}>
                      {n > 0 && ', '}
                      <IdChip id={s.id} className="text-[11px]" /> ({grams(s.netGrams)})
                    </span>
                  ))}
                </p>
              )}
            </li>
          )
        })}
        {children.length > 0 && (
          <li className="relative pl-7">
            <span className="thread-node absolute left-[3px] top-1.5 size-2.5 rotate-45 bg-saffron-500" aria-hidden />
            <p className="text-sm text-graphite-700">Split into {children.length} packages:</p>
            <ul className="mt-1 space-y-1 text-sm">
              {children.map((c) => (
                <li key={c.id}>
                  <IdChip id={c.id} /> <span className="text-graphite-600">{grams(c.netGrams)}</span>
                </li>
              ))}
            </ul>
          </li>
        )}
      </ol>
    </section>
  )
}

function Timeline({ unit, history, checks }: { unit: Unit; history: TraceEvent[]; checks: ReturnType<typeof chainStatus>['checks'] }) {
  const d = useData()
  const [open, setOpen] = useState<string | null>(null)
  return (
    <section>
      <h2 className="font-display text-2xl text-burgundy-900">Recorded history</h2>
      <p className="mt-1 text-sm text-graphite-700">
        {unit.kind === 'package'
          ? 'Includes the source batch’s history up to the moment this package was sealed.'
          : 'Every event recorded against this batch.'}{' '}
        Expand an event to inspect what was recorded.
      </p>
      <ol className="mt-5 border-l-2 border-ivory-300">
        {history.map((e) => {
          const state = anchorState(d, e, checks)
          const block = e.blockIndex !== undefined ? d.ledger[e.blockIndex] : undefined
          const isOpen = open === e.id
          const inherited = e.subjectId !== unit.id
          return (
            <li key={e.id} className="relative pb-5 pl-5 last:pb-0">
              <span
                aria-hidden
                className={cx(
                  'absolute -left-[7px] top-1.5 size-3 rotate-45',
                  state === 'anchored' && 'bg-saffron-500',
                  state === 'off-ledger' && 'border-2 border-graphite-400 bg-ivory-100',
                  state === 'broken' && 'bg-stigma-500',
                )}
              />
              <button
                onClick={() => setOpen(isOpen ? null : e.id)}
                className="group flex w-full items-start justify-between gap-3 text-left"
                aria-expanded={isOpen}
              >
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-medium text-graphite-900">{eventLabels[e.type]}</span>
                    <AnchorPill state={state} index={e.blockIndex} />
                    {inherited && <span className="text-xs text-graphite-600">on {e.subjectId}</span>}
                  </span>
                  <span className="mt-0.5 block text-sm text-graphite-700">{publicSummary(e)}</span>
                  <span className="mt-0.5 block text-xs text-graphite-600">
                    {e.type === 'ordered' ? 'A buyer' : d.businesses[e.actorId]?.name ?? e.actorId}, {fmtDateTime(e.at)}
                  </span>
                </span>
                <ChevronDown className={cx('mt-1 size-4 shrink-0 text-graphite-400 transition-transform', isOpen && 'rotate-180')} />
              </button>
              {isOpen && (
                <div className="mt-3 overflow-hidden rounded-md bg-graphite-900 p-3 text-xs text-ivory-200">
                  <dl className="grid grid-cols-[110px_1fr] gap-x-3 gap-y-1 font-mono">
                    <dt className="text-graphite-400">event</dt>
                    <dd>{e.id}</dd>
                    <dt className="text-graphite-400">type</dt>
                    <dd>{e.type}</dd>
                    <dt className="text-graphite-400">subject</dt>
                    <dd>{e.subjectId}</dd>
                    <dt className="text-graphite-400">batch</dt>
                    <dd>{e.batchId}</dd>
                    <dt className="text-graphite-400">actor</dt>
                    <dd>{e.type === 'ordered' ? 'buyer (private)' : e.actorId}</dd>
                    <dt className="text-graphite-400">timestamp</dt>
                    <dd className="break-all">{e.at}</dd>
                    {e.grams !== undefined && (
                      <>
                        <dt className="text-graphite-400">quantity</dt>
                        <dd>{e.grams} g</dd>
                      </>
                    )}
                    {Object.entries(e.data)
                      .filter(([k]) => !['asking', 'order'].includes(k))
                      .map(([k, v]) => (
                        <FragmentRow key={k} k={k} v={String(v)} />
                      ))}
                    <dt className="text-graphite-400">ledger ref</dt>
                    <dd className="break-all">
                      {block ? (
                        <>
                          block #{block.index}, {block.hash}
                        </>
                      ) : (
                        'not anchored (pending or off-ledger record)'
                      )}
                    </dd>
                  </dl>
                  {state === 'broken' && (
                    <p className="mt-2 flex items-center gap-1.5 text-stigma-400">
                      <AlertTriangle className="size-3.5" /> The stored block no longer matches its hash.
                    </p>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/** Public view: buyers and prices stay private. */
function publicSummary(e: TraceEvent) {
  if (e.type === 'ordered') return `${e.grams} g sold to a buyer`
  return e.summary.replace(/ at ₹\d+\/g/, '')
}

function FragmentRow({ k, v }: { k: string; v: string }) {
  return (
    <>
      <dt className="text-graphite-400">{k}</dt>
      <dd className="break-all">{v}</dd>
    </>
  )
}

function AnchorPill({ state, index }: { state: 'anchored' | 'off-ledger' | 'broken'; index?: number }) {
  if (state === 'anchored') return <Pill t="gold">Anchored #{index}</Pill>
  if (state === 'broken') return <Pill t="red">Hash mismatch #{index}</Pill>
  return <Pill>Off-ledger</Pill>
}

function ReportDiscrepancy({ id }: { id: string }) {
  const toast = useDemo((s) => s.toast)
  const [open, setOpen] = useState(false)
  const [kind, setKind] = useState('weight')
  const [msg, setMsg] = useState('')
  if (!open) {
    return (
      <Button variant="secondary" className="w-full text-burgundy-800" onClick={() => setOpen(true)}>
        Report a discrepancy
      </Button>
    )
  }
  return (
    <form
      className="space-y-3 rounded-md bg-ivory-50 p-4 ring-1 ring-ivory-300"
      onSubmit={(e) => {
        e.preventDefault()
        if (!msg.trim()) {
          toast('error', 'Describe what doesn’t match so a reviewer can check it.')
          return
        }
        toast('ok', 'Report recorded for review (demo)')
        setOpen(false)
        setMsg('')
      }}
    >
      <h2 className="font-medium">Report a discrepancy for {id}</h2>
      <Field label="What doesn’t match?">
        <select value={kind} onChange={(e) => setKind(e.target.value)} className={inputCls}>
          <option value="weight">Weight differs from the label</option>
          <option value="grade">Quality doesn’t match the grade</option>
          <option value="seal">Seal or packaging tampered</option>
          <option value="other">Something else</option>
        </select>
      </Field>
      <Field label="Details">
        <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={3} className={cx(inputCls, 'h-auto py-2')} />
      </Field>
      <div className="flex gap-2">
        <Button type="submit" size="sm">
          Send report
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
