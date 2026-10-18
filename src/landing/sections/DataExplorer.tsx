import { Fragment, useMemo, useState, type ReactNode } from 'react'
import { useData } from '../../store/store'
import type { DemoData } from '../../domain/ops'
import { bizName, eventLabels } from '../../domain/ops'
import { fmtDate, inr, latestReference } from '../../domain/selectors'
import { shortHash } from '../../domain/ledger'
import type { EventType, Grade } from '../../domain/types'
import { SectionHead } from '../parts-b/SectionHead'
import { PriceChart, PriceStrip, gradeColor } from '../parts-b/PriceChart'
import { DemoTag, cx } from '../../ui/primitives'

type Row = { id: string; raw: unknown }
interface Col {
  h: string
  get: (r: never) => ReactNode
  mono?: boolean
  num?: boolean
}
interface Table {
  key: string
  label: string
  note: string
  rows: (d: DemoData) => Row[]
  cols: Col[]
}

const withRaw = <T extends { id: string }>(xs: T[]) => xs.map((x) => ({ ...x, raw: x }))
const signed = (g: number) => `${g > 0 ? '+' : ''}${g.toLocaleString('en-IN')} g`

function tables(d: DemoData): Table[] {
  const n = (id: string) => bizName(d, id)
  return [
    {
      key: 'businesses',
      label: 'Businesses',
      note: 'Participants and their verification status. Contact details stay in the database and never reach the ledger.',
      rows: (d) => withRaw(Object.values(d.businesses)),
      cols: [
        { h: 'id', get: (r: { id: string }) => r.id, mono: true },
        { h: 'name', get: (r: { name: string }) => r.name },
        { h: 'role', get: (r: { role: string }) => r.role },
        { h: 'district', get: (r: { district: string }) => r.district },
        { h: 'verification', get: (r: { verification: string }) => r.verification },
      ] as Col[],
    },
    {
      key: 'batches',
      label: 'Batches',
      note: 'One row per registered harvest. The grade is declared unless a quality record raises the evidence level.',
      rows: (d) => withRaw(Object.values(d.batches)),
      cols: [
        { h: 'id', get: (r: { id: string }) => r.id, mono: true },
        { h: 'grower', get: (r: { growerId: string }) => n(r.growerId) },
        { h: 'origin', get: (r: { village: string; district: string }) => `${r.village}, ${r.district}` },
        { h: 'initial', get: (r: { initialGrams: number }) => `${r.initialGrams.toLocaleString('en-IN')} g`, num: true },
        { h: 'now', get: (r: { grams: number }) => `${r.grams.toLocaleString('en-IN')} g`, num: true },
        { h: 'grade', get: (r: { declaredGrade: string; evidence: string }) => `${r.declaredGrade} (${r.evidence})` },
        { h: 'status', get: (r: { status: string }) => r.status },
      ] as Col[],
    },
    {
      key: 'transfers',
      label: 'Custody transfers',
      note: 'Two-sided: the sender dispatches, the receiver confirms what actually arrived.',
      rows: (d) => withRaw(Object.values(d.transfers)).reverse(),
      cols: [
        { h: 'id', get: (r: { id: string }) => r.id, mono: true },
        { h: 'record', get: (r: { subjectId: string }) => r.subjectId, mono: true },
        { h: 'from', get: (r: { fromId: string }) => n(r.fromId) },
        { h: 'to', get: (r: { toId: string }) => n(r.toId) },
        { h: 'sent', get: (r: { grams: number }) => `${r.grams} g`, num: true },
        { h: 'received', get: (r: { receivedGrams?: number }) => (r.receivedGrams !== undefined ? `${r.receivedGrams} g` : '—'), num: true },
        { h: 'status', get: (r: { status: string }) => r.status },
      ] as Col[],
    },
    {
      key: 'packages',
      label: 'Packages',
      note: 'Each package points to its parent (a batch or another package) and to its root batch.',
      rows: (d) => withRaw(Object.values(d.packages)),
      cols: [
        { h: 'id', get: (r: { id: string }) => r.id, mono: true },
        { h: 'parent', get: (r: { parentId: string }) => r.parentId, mono: true },
        { h: 'root batch', get: (r: { batchId: string }) => r.batchId, mono: true },
        { h: 'net', get: (r: { netGrams: number }) => `${r.netGrams} g`, num: true },
        { h: 'now', get: (r: { grams: number }) => `${r.grams} g`, num: true },
        { h: 'custodian', get: (r: { custodianId: string }) => n(r.custodianId) },
        { h: 'status', get: (r: { status: string }) => r.status },
      ] as Col[],
    },
    {
      key: 'movements',
      label: 'Inventory movements',
      note: 'Every change to stock is an explicit movement. Opening + additions − removals − losses = closing.',
      rows: (d) => withRaw(d.movements).reverse(),
      cols: [
        { h: 'id', get: (r: { id: string }) => r.id, mono: true },
        { h: 'record', get: (r: { unitId: string }) => r.unitId, mono: true },
        { h: 'holder', get: (r: { holderId: string }) => n(r.holderId) },
        { h: 'kind', get: (r: { kind: string }) => r.kind },
        { h: 'grams', get: (r: { grams: number }) => signed(r.grams), num: true },
        { h: 'ref', get: (r: { ref: string }) => r.ref, mono: true },
      ] as Col[],
    },
    {
      key: 'quality',
      label: 'Quality records',
      note: 'Grading evidence. Only a lab report makes a grade lab-verified.',
      rows: (d) => withRaw(d.quality),
      cols: [
        { h: 'id', get: (r: { id: string }) => r.id, mono: true },
        { h: 'batch', get: (r: { batchId: string }) => r.batchId, mono: true },
        { h: 'grade', get: (r: { grade: string }) => r.grade },
        { h: 'method', get: (r: { method: string }) => r.method },
        { h: 'evidence', get: (r: { level: string }) => r.level },
        { h: 'crocin', get: (r: { crocin?: number }) => r.crocin ?? '—', num: true },
        { h: 'document hash', get: (r: { docHash: string }) => shortHash(r.docHash, 6), mono: true },
      ] as Col[],
    },
    {
      key: 'listings',
      label: 'Listings',
      note: 'Each listing is tied to a package, and can never offer more than that package holds.',
      rows: (d) => withRaw(Object.values(d.listings)),
      cols: [
        { h: 'id', get: (r: { id: string }) => r.id, mono: true },
        { h: 'package', get: (r: { packageId: string }) => r.packageId, mono: true },
        { h: 'seller', get: (r: { sellerId: string }) => n(r.sellerId) },
        { h: 'asking', get: (r: { askingPerGram: number }) => `${inr(r.askingPerGram)}/g`, num: true },
        { h: 'min order', get: (r: { minOrderGrams: number }) => `${r.minOrderGrams} g`, num: true },
        { h: 'status', get: (r: { status: string }) => r.status },
      ] as Col[],
    },
    {
      key: 'trade',
      label: 'Enquiries & orders',
      note: 'Quotes and agreed prices are visible only to the two parties and admins.',
      rows: (d) => [
        ...Object.values(d.orders).map((o) => ({ ...o, kind: 'order', raw: o })),
        ...Object.values(d.enquiries).map((e) => ({ ...e, kind: 'enquiry', raw: e })),
      ],
      cols: [
        { h: 'id', get: (r: { id: string }) => r.id, mono: true },
        { h: 'type', get: (r: { kind: string }) => r.kind },
        { h: 'listing', get: (r: { listingId: string }) => r.listingId, mono: true },
        { h: 'buyer', get: (r: { buyerId: string }) => n(r.buyerId) },
        { h: 'grams', get: (r: { grams: number }) => `${r.grams} g`, num: true },
        {
          h: 'price',
          get: (r: { agreedPerGram?: number; quotePerGram?: number }) =>
            r.agreedPerGram ? `${inr(r.agreedPerGram)}/g agreed` : r.quotePerGram ? `${inr(r.quotePerGram)}/g quoted` : '—',
          num: true,
        },
        { h: 'status', get: (r: { status: string }) => r.status },
      ] as Col[],
    },
    {
      key: 'anchors',
      label: 'Ledger anchors',
      note: 'Links between confirmed events and the block that holds their fingerprint.',
      rows: (d) =>
        d.ledger
          .map((b) => {
            const e = d.events.find((x) => x.id === b.eventId)
            return { id: `#${b.index}`, index: b.index, eventId: b.eventId, subject: e?.subjectId ?? '', type: e?.type, hash: b.hash, prevHash: b.prevHash, raw: b }
          })
          .reverse(),
      cols: [
        { h: 'block', get: (r: { id: string }) => r.id, mono: true },
        { h: 'event', get: (r: { eventId: string }) => r.eventId, mono: true },
        { h: 'record', get: (r: { subject: string }) => r.subject, mono: true },
        { h: 'type', get: (r: { type?: EventType }) => (r.type ? eventLabels[r.type] : '') },
        { h: 'hash', get: (r: { hash: string }) => shortHash(r.hash, 8), mono: true },
        { h: 'previous', get: (r: { prevHash: string }) => shortHash(r.prevHash, 8), mono: true },
      ] as Col[],
    },
    {
      key: 'audit',
      label: 'Audit log',
      note: 'Administrative actions. Admins add correction records rather than rewriting history.',
      rows: (d) => withRaw(d.audit).reverse(),
      cols: [
        { h: 'id', get: (r: { id: string }) => r.id, mono: true },
        { h: 'when', get: (r: { at: string }) => fmtDate(r.at) },
        { h: 'actor', get: (r: { actorId: string }) => n(r.actorId) },
        { h: 'action', get: (r: { action: string }) => r.action, mono: true },
        { h: 'target', get: (r: { target: string }) => r.target, mono: true },
        { h: 'detail', get: (r: { detail: string }) => r.detail },
      ] as Col[],
    },
  ]
}

export default function DataExplorer() {
  const data = useData()
  const all = useMemo(() => tables(data), [data])
  const [tab, setTab] = useState('batches')
  const [open, setOpen] = useState<string | null>(null)
  const [view, setView] = useState<'public' | 'party'>('public')
  const t = all.find((x) => x.key === tab)!
  const rows = t.rows(data)

  return (
    <section id="data" data-tone="dark" className="bg-graphite-950 text-ivory-100">
      <div className="mx-auto max-w-[1400px] px-5 py-28 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead id="data" dark title="The records behind every claim.">
            This is the live demo database. Everything you do in the simulation or the workspace shows up here. Rows from
            the walkthrough batch are marked in saffron. Select a row to see the full record.
          </SectionHead>
          <DemoTag />
        </div>

        <div className="mt-10 flex gap-1 overflow-x-auto border-b border-graphite-700" role="tablist" aria-label="Tables">
          {all.map((x) => (
            <button
              key={x.key}
              role="tab"
              aria-selected={tab === x.key}
              onClick={() => {
                setTab(x.key)
                setOpen(null)
              }}
              className={cx(
                '-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-sm transition-colors',
                tab === x.key ? 'border-saffron-500 text-ivory-50' : 'border-transparent text-graphite-400 hover:text-graphite-200',
              )}
            >
              {x.label}
              <span className="num ml-1.5 font-mono text-[11px] text-graphite-600">{x.rows(data).length}</span>
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm text-graphite-400">{t.note}</p>

        <div className="mt-4 max-h-[460px] overflow-auto rounded-lg border border-graphite-700 bg-graphite-900" role="tabpanel">
          <table className="w-full min-w-[760px] text-left text-[13px]">
            <thead className="sticky top-0 bg-graphite-800 text-graphite-300">
              <tr>
                {t.cols.map((c) => (
                  <th key={c.h} className={cx('px-3 py-2 font-medium', c.num && 'text-right')}>{c.h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const demo = JSON.stringify(r.raw).includes('DEMO')
                const isOpen = open === r.id
                return (
                  <Fragment key={r.id}>
                    <tr
                      onClick={() => setOpen(isOpen ? null : r.id)}
                      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen(isOpen ? null : r.id))}
                      tabIndex={0}
                      aria-expanded={isOpen}
                      className={cx(
                        'cursor-pointer border-t border-graphite-800 transition-colors hover:bg-graphite-800/70',
                        demo && 'bg-saffron-500/10 shadow-[inset_3px_0_0_#e9a23b]',
                        isOpen && 'bg-graphite-800',
                      )}
                    >
                      {t.cols.map((c) => (
                        <td
                          key={c.h}
                          className={cx(
                            'px-3 py-2 text-graphite-200',
                            c.mono && 'font-mono text-[12px] text-ivory-100',
                            c.num && 'num text-right',
                          )}
                        >
                          {(c.get as (r: unknown) => ReactNode)(r)}
                        </td>
                      ))}
                    </tr>
                    {isOpen && (
                      <tr className="bg-graphite-950">
                        <td colSpan={t.cols.length} className="px-3 py-3">
                          <pre className="overflow-x-auto font-mono text-[12px] leading-5 text-saffron-200">{JSON.stringify(r.raw, null, 2)}</pre>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </div>

        <PricePanel data={data} view={view} setView={setView} />
      </div>
    </section>
  )
}

function PricePanel({ data, view, setView }: { data: DemoData; view: 'public' | 'party'; setView: (v: 'public' | 'party') => void }) {
  const grades: Grade[] = ['Mongra', 'Lachha', 'Guchhi']
  const summary = grades.map((g) => {
    const ref = latestReference(data, g)
    const asking = data.prices.filter((p) => p.kind === 'asking' && p.grade === g).map((p) => p.perGram)
    const agreed = data.prices.filter((p) => p.kind === 'agreed' && p.grade === g)
    return { g, ref, asking, agreed }
  })

  return (
    <div className="mt-20 grid gap-10 border-t border-graphite-700 pt-14 xl:grid-cols-[1fr_1.5fr]">
      <div>
        <h3 className="font-display text-3xl text-ivory-50 sm:text-4xl">Three prices, never blurred.</h3>
        <div className="mt-6 space-y-5 text-[15px] leading-relaxed text-graphite-300">
          <p>
            <strong className="font-semibold text-ivory-50">Reference price</strong> is a benchmark for one grade, unit and
            date, produced by a stated method. Here that's a demo method: the median agreed bulk price over 30 days. It is not
            an official market price.
          </p>
          <p>
            <strong className="font-semibold text-ivory-50">Asking price</strong> is whatever a seller sets on a listing.
            It's public, and sellers are free to differ from the reference.
          </p>
          <p>
            <strong className="font-semibold text-ivory-50">Agreed price</strong> is recorded when an order is confirmed.
            Only the buyer, the seller and admins can see it, along with any quotes.
          </p>
        </div>

        <div className="mt-8 inline-flex rounded-md border border-graphite-600 p-0.5 text-sm" role="radiogroup" aria-label="View prices as">
          {(['public', 'party'] as const).map((v) => (
            <button
              key={v}
              role="radio"
              aria-checked={view === v}
              onClick={() => setView(v)}
              className={cx('rounded px-3 py-1.5', view === v ? 'bg-ivory-100 text-graphite-900' : 'text-graphite-300 hover:text-ivory-50')}
            >
              {v === 'public' ? 'View as the public' : 'View as a party to the trade'}
            </button>
          ))}
        </div>

        <table className="mt-6 w-full text-left text-sm">
          <thead className="text-graphite-400">
            <tr>
              <th className="py-2 font-normal">Grade</th>
              <th className="py-2 text-right font-normal">Reference</th>
              <th className="py-2 text-right font-normal">Asking range</th>
              <th className="py-2 text-right font-normal">Agreed</th>
            </tr>
          </thead>
          <tbody className="num">
            {summary.map((s) => (
              <tr key={s.g} className="border-t border-graphite-800">
                <td className="py-2">
                  <span className="flex items-center gap-2 text-ivory-50">
                    <span className="h-0.5 w-3" style={{ background: gradeColor[s.g] }} />
                    {s.g}
                  </span>
                </td>
                <td className="py-2 text-right text-graphite-200">{s.ref ? `${inr(s.ref.perGram)}/g` : '—'}</td>
                <td className="py-2 text-right text-graphite-200">
                  {s.asking.length ? `${inr(Math.min(...s.asking))}–${inr(Math.max(...s.asking))}` : '—'}
                </td>
                <td className="py-2 text-right text-graphite-200">
                  {view === 'public' ? (
                    <span className="text-graphite-600">Private</span>
                  ) : s.agreed.length ? (
                    s.agreed.map((a) => `${inr(a.perGram)}`).join(', ')
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-6">
        <div className="rounded-lg border border-graphite-700 bg-graphite-900 p-5">
          <p className="text-sm text-ivory-50">Today's prices against the reference, INR per gram</p>
          <p className="text-xs text-graphite-400">Retail tins ask more per gram than bulk lots, which is why every price states its quantity.</p>
          <div className="mt-4">
            <PriceStrip data={data} view={view} />
          </div>
        </div>
        <div className="rounded-lg border border-graphite-700 bg-graphite-900 p-5">
          <p className="text-sm text-ivory-50">Reference price by grade, INR per gram, bulk ≥ 100 g</p>
          <div className="mt-4">
            <PriceChart data={data} />
          </div>
        </div>
      </div>
    </div>
  )
}
