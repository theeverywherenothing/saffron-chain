import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useData } from '../store/store'
import { eventLabels, getUnit } from '../domain/ops'
import { anchorState, fmtDate, fmtDateTime, grams, reconcile } from '../domain/selectors'
import { verifyChain } from '../domain/ledger'
import type { TraceEvent } from '../domain/types'
import { cx, Pill } from '../ui/primitives'

export function PageHeader({ title, lede, actions }: { title: string; lede?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-graphite-200 pb-5">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-medium tracking-tight text-burgundy-900">{title}</h1>
        {lede && <p className="mt-1.5 text-[15px] leading-relaxed text-graphite-600">{lede}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Panel({
  title,
  aside,
  children,
  className,
  pad = true,
}: {
  title?: ReactNode
  aside?: ReactNode
  children: ReactNode
  className?: string
  pad?: boolean
}) {
  return (
    <section className={cx('rounded-lg border border-graphite-200 bg-ivory-50', className)}>
      {title && (
        <header className="flex items-center justify-between gap-3 border-b border-graphite-200 px-4 py-2.5">
          <h2 className="text-[15px] font-semibold text-graphite-900">{title}</h2>
          {aside && <div className="text-sm text-graphite-600">{aside}</div>}
        </header>
      )}
      <div className={pad ? 'p-4' : undefined}>{children}</div>
    </section>
  )
}

/** Plain data table. Rows are arrays of cells; first column left-aligned. */
export function Table({
  head,
  rows,
  empty = 'Nothing here yet.',
  numeric = [],
}: {
  head: ReactNode[]
  rows: { key: string; cells: ReactNode[]; tone?: 'muted' | 'alert' }[]
  empty?: string
  numeric?: number[]
}) {
  if (!rows.length) return <p className="px-4 py-6 text-sm text-graphite-600">{empty}</p>
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-graphite-200 text-left text-xs text-graphite-600">
            {head.map((h, i) => (
              <th key={i} className={cx('px-4 py-2 font-medium', numeric.includes(i) && 'text-right')}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.key}
              className={cx(
                'border-b border-graphite-200/60 last:border-0',
                r.tone === 'muted' && 'text-graphite-400',
                r.tone === 'alert' && 'bg-saffron-100/50',
              )}
            >
              {r.cells.map((c, i) => (
                <td key={i} className={cx('px-4 py-2.5 align-middle', numeric.includes(i) && 'num text-right')}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function BizName({ id, className }: { id: string; className?: string }) {
  const data = useData()
  return <span className={className}>{data.businesses[id]?.name ?? id}</span>
}

export function RecordLink({ id }: { id: string }) {
  return (
    <Link to={`/app/record/${id}`} className="font-mono text-[12px] text-burgundy-800 underline decoration-burgundy-800/30 underline-offset-2 hover:decoration-burgundy-800">
      {id}
    </Link>
  )
}

export function Stat({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-graphite-600">{label}</dt>
      <dd className="num mt-0.5 text-xl font-semibold text-graphite-900">{value}</dd>
      {note && <dd className="text-xs text-graphite-600">{note}</dd>}
    </div>
  )
}

const eventDot: Partial<Record<TraceEvent['type'], string>> = {
  registered: 'bg-graphite-400',
  approved: 'bg-leaf-500',
  rejected: 'bg-stigma-500',
  'transfer-initiated': 'bg-crocus-500',
  'transfer-confirmed': 'bg-crocus-700',
  graded: 'bg-saffron-500',
  split: 'bg-burgundy-700',
  listed: 'bg-burgundy-800',
  ordered: 'bg-saffron-600',
  'loss-recorded': 'bg-stigma-400',
  correction: 'bg-graphite-900',
}

/** Event history with an expandable inspector showing exactly what was anchored. */
export function EventTimeline({ events, showSubject = false }: { events: TraceEvent[]; showSubject?: boolean }) {
  const data = useData()
  const checks = useMemo(() => verifyChain(data.ledger), [data.ledger])
  const [open, setOpen] = useState<string | null>(null)
  if (!events.length) return <p className="text-sm text-graphite-600">No events recorded.</p>
  return (
    <ol className="relative ml-1.5 border-l border-graphite-200">
      {events.map((e) => {
        const state = anchorState(data, e, checks)
        const block = e.blockIndex !== undefined ? data.ledger[e.blockIndex] : undefined
        const isOpen = open === e.id
        return (
          <li key={e.id} className="relative pb-4 pl-5 last:pb-0">
            <span className={cx('absolute -left-[5px] top-1.5 size-2.5 rotate-45', eventDot[e.type] ?? 'bg-graphite-400')} />
            <button
              onClick={() => setOpen(isOpen ? null : e.id)}
              aria-expanded={isOpen}
              className="grid w-full grid-cols-[1fr_auto] items-start gap-x-3 text-left"
            >
              <span className="min-w-0">
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-sm font-semibold text-graphite-900">{eventLabels[e.type]}</span>
                  {showSubject && <span className="font-mono text-[11px] text-graphite-600">{e.subjectId}</span>}
                  <span className="text-xs text-graphite-600">
                    {fmtDateTime(e.at)} by <BizName id={e.actorId} />
                  </span>
                </span>
                <span className="mt-0.5 block text-sm text-graphite-700">{e.summary}</span>
              </span>
              <span className="pt-0.5">
                {state === 'anchored' && <Pill t="gold">Block #{e.blockIndex}</Pill>}
                {state === 'off-ledger' && <Pill>Database only</Pill>}
                {state === 'broken' && <Pill t="red">Block #{e.blockIndex} fails check</Pill>}
              </span>
            </button>
            {isOpen && (
              <div className="mt-2 rounded-md bg-graphite-900 p-3 font-mono text-[11.5px] leading-relaxed text-graphite-200">
                <dl className="grid grid-cols-[8.5rem_1fr] gap-x-3 gap-y-0.5">
                  <dt className="text-graphite-400">event</dt>
                  <dd>{e.id}</dd>
                  <dt className="text-graphite-400">type</dt>
                  <dd>{e.type}</dd>
                  <dt className="text-graphite-400">subject / batch</dt>
                  <dd>
                    {e.subjectId} / {e.batchId}
                  </dd>
                  <dt className="text-graphite-400">actor</dt>
                  <dd>{e.actorId}</dd>
                  <dt className="text-graphite-400">timestamp</dt>
                  <dd>{e.at}</dd>
                  {e.grams !== undefined && (
                    <>
                      <dt className="text-graphite-400">quantity</dt>
                      <dd>{e.grams} g</dd>
                    </>
                  )}
                  {Object.entries(e.data).map(([k, v]) => (
                    <FragmentRow key={k} k={k} v={String(v)} />
                  ))}
                  <dt className="text-graphite-400">ledger</dt>
                  <dd>
                    {block ? (
                      <span className={state === 'broken' ? 'text-stigma-400' : 'text-saffron-400'}>
                        block #{block.index}  hash {block.hash.slice(0, 16)}…  prev {block.prevHash.slice(0, 12)}…
                      </span>
                    ) : (
                      'not anchored (pending, rejected or internal record)'
                    )}
                  </dd>
                </dl>
                {block && (
                  <p className="mt-2 break-all border-t border-graphite-700 pt-2 text-graphite-400">
                    <span className="text-graphite-300">anchored payload </span>
                    {block.payload}
                  </p>
                )}
                <p className="mt-2 text-[10.5px] text-saffron-500/80">Simulated ledger entry — no network or consensus.</p>
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

function FragmentRow({ k, v }: { k: string; v: string }) {
  return (
    <>
      <dt className="text-graphite-400">{k}</dt>
      <dd className="break-all">{k.toLowerCase().includes('hash') ? `${v.slice(0, 24)}…` : v}</dd>
    </>
  )
}

/** Opening + additions − removals − documented losses = closing. */
export function ReconTable({ unitId }: { unitId: string }) {
  const data = useData()
  const r = useMemo(() => reconcile(data, unitId), [data, unitId])
  const transfersIn = r.movements.filter((m) => m.kind === 'transfer-in').reduce((a, m) => a + m.grams, 0)
  const transfersOut = -r.movements.filter((m) => m.kind === 'transfer-out').reduce((a, m) => a + m.grams, 0)
  const rows: [string, number, string][] = [
    ['Opening (registered or packed)', r.opening, ''],
    ['Custody moves in / out', transfersIn - transfersOut, 'custody changes, quantity does not'],
    ['Documented losses & samples', -r.losses, ''],
    ['Sold', -r.sales, ''],
    ['Split into packages', -r.splitOut, ''],
  ]
  return (
    <div className="text-sm">
      <table className="w-full">
        <tbody>
          {rows.map(([label, g, note]) => (
            <tr key={label} className="border-b border-graphite-200/60">
              <td className="py-1.5 text-graphite-700">
                {label}
                {note && <span className="ml-1 text-xs text-graphite-400">({note})</span>}
              </td>
              <td className="num py-1.5 text-right font-mono text-[13px]">
                {g > 0 && label !== rows[0][0] ? '+' : ''}
                {g === 0 ? '0' : g.toLocaleString('en-IN')} g
              </td>
            </tr>
          ))}
          <tr>
            <td className="pt-2 font-semibold">Closing</td>
            <td className="num pt-2 text-right font-mono text-[13px] font-semibold">{r.closing.toLocaleString('en-IN')} g</td>
          </tr>
        </tbody>
      </table>
      <p className={cx('mt-2 text-xs', r.balanced ? 'text-leaf-600' : 'text-stigma-500')}>
        {r.balanced
          ? `Reconciles with the recorded ${r.recorded.toLocaleString('en-IN')} g.`
          : `Does not reconcile: record shows ${r.recorded} g.`}
      </p>
    </div>
  )
}

export function UnitSummary({ id }: { id: string }) {
  const data = useData()
  const u = getUnit(data, id)
  if (!u) return null
  return (
    <span className="text-sm text-graphite-700">
      {u.kind === 'batch' ? `${u.village}, ${u.district}, harvested ${fmtDate(u.harvestDate)}` : u.packagingType},{' '}
      <span className="num font-medium">{grams(u.grams)}</span>
    </span>
  )
}

export function AttentionItem({ to, children, tag }: { to: string; children: ReactNode; tag?: ReactNode }) {
  return (
    <li>
      <Link
        to={to}
        className="group flex items-center gap-3 border-b border-graphite-200/60 px-4 py-2.5 text-sm last:border-0 hover:bg-saffron-100/40"
      >
        <span className="size-1.5 shrink-0 rotate-45 bg-saffron-500" aria-hidden />
        <span className="min-w-0 flex-1 text-graphite-800">{children}</span>
        {tag}
        <ChevronRight className="size-4 text-graphite-400 group-hover:text-burgundy-800" />
      </Link>
    </li>
  )
}
