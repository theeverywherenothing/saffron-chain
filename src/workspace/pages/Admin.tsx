import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../../store/store'
import * as op from '../../domain/ops'
import { fmtDate, fmtDateTime, grams, inr, roleLabel } from '../../domain/selectors'
import type { PriceKind, Verification } from '../../domain/types'
import { Button, cx, EvidenceBadge, Hash, inputCls, Pill, StatusPill } from '../../ui/primitives'
import { BizName, EventTimeline, PageHeader, Panel, RecordLink, Table } from '../components'
import { useMe, useRun } from '../lib/hooks'

export function Review() {
  const data = useData()
  const queue = useMemo(() => Object.values(data.batches).filter((b) => b.status === 'pending-review'), [data.batches])
  const recent = useMemo(() => data.events.filter((e) => e.type === 'approved' || e.type === 'rejected').slice(-6).reverse(), [data.events])
  return (
    <>
      <PageHeader
        title="Batch review"
        lede="Check each submission's documents. Approval anchors the registration to the ledger and lets the batch move. A rejection needs a reason the grower can act on."
      />
      <div className="grid gap-6">
        {queue.length === 0 && (
          <Panel>
            <p className="text-sm text-graphite-600">The queue is empty.</p>
          </Panel>
        )}
        {queue.map((b) => (
          <ReviewCard key={b.id} id={b.id} />
        ))}
        <Panel title="Recent decisions">
          <EventTimeline events={recent} showSubject />
        </Panel>
      </div>
    </>
  )
}

function ReviewCard({ id }: { id: string }) {
  const data = useData()
  const { biz } = useMe()
  const run = useRun()
  const [reason, setReason] = useState('')
  const b = data.batches[id]
  const grower = data.businesses[b.growerId]
  const hasHarvestNote = b.documents.some((d) => d.kind === 'harvest-note')
  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <RecordLink id={b.id} /> <StatusPill status={b.status} />
        </span>
      }
      aside={`Submitted ${fmtDateTime(b.createdAt)}`}
    >
      <div className="grid gap-5 md:grid-cols-[1fr_1fr]">
        <dl className="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-1 text-sm">
          <dt className="text-graphite-600">Grower</dt>
          <dd>
            {grower.name} <Pill t={grower.verification === 'verified' ? 'green' : 'gold'}>{grower.verification}</Pill>
          </dd>
          <dt className="text-graphite-600">Origin</dt>
          <dd>
            {b.village}, {b.district}
          </dd>
          <dt className="text-graphite-600">Harvest</dt>
          <dd>{fmtDate(b.harvestDate)}</dd>
          <dt className="text-graphite-600">Weight</dt>
          <dd className="num">{grams(b.initialGrams)}</dd>
          <dt className="text-graphite-600">Grade</dt>
          <dd>
            <EvidenceBadge level={b.evidence} grade={b.declaredGrade} />
          </dd>
          {b.notes && (
            <>
              <dt className="text-graphite-600">Notes</dt>
              <dd>{b.notes}</dd>
            </>
          )}
        </dl>
        <div>
          <p className="mb-1 text-sm font-medium">Documents</p>
          <ul className="text-sm">
            {b.documents.map((d) => (
              <li key={d.id} className="flex items-center gap-2 border-b border-graphite-200/60 py-1.5 last:border-0">
                <span className="flex-1">{d.name}</span>
                <Hash value={d.hash} n={6} className="text-graphite-600" />
              </li>
            ))}
            {b.documents.length === 0 && <li className="text-graphite-600">None attached.</li>}
          </ul>
          {!hasHarvestNote && <p className="mt-2 text-sm text-stigma-500">No harvest note attached.</p>}
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-end gap-2 border-t border-graphite-200 pt-4">
        <Button onClick={() => run((d) => op.reviewBatch(d, { batchId: id, reviewerId: biz.id, decision: 'approve' }), `${id} approved and anchored`)}>Approve</Button>
        <input className={cx(inputCls, 'min-w-72 flex-1')} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for rejection, shown to the grower" aria-label="Reason for rejection" />
        <Button variant="secondary" onClick={() => run((d) => op.reviewBatch(d, { batchId: id, reviewerId: biz.id, decision: 'reject', reason }), `${id} rejected`)}>
          Reject
        </Button>
      </div>
    </Panel>
  )
}

export function Accounts() {
  const data = useData()
  const { biz } = useMe()
  const run = useRun()
  const list = useMemo(
    () => Object.values(data.businesses).sort((a, b) => (a.verification === 'pending' ? -1 : b.verification === 'pending' ? 1 : 0)),
    [data.businesses],
  )
  const set = (id: string, v: Verification, reason: string) =>
    run((d) => op.setVerification(d, { businessId: id, adminId: biz.id, verification: v, reason }), `Account ${v === 'verified' ? 'verified' : v}`)
  return (
    <>
      <PageHeader title="Accounts" lede="Participants must be verified before they can register batches, receive stock or sell. Every change is written to the audit log." />
      <Panel pad={false}>
        <Table
          head={['Business', 'Role', 'Place', 'Joined', 'Status', '']}
          rows={list.map((b) => ({
            key: b.id,
            tone: b.verification === 'pending' ? 'alert' : undefined,
            cells: [
              <span>
                <span className="font-medium">{b.name}</span>
                <span className="block font-mono text-[11px] text-graphite-600">{b.id}</span>
              </span>,
              roleLabel[b.role],
              b.place,
              fmtDate(b.joinedAt),
              <StatusPill status={b.verification} />,
              b.role === 'admin' ? (
                ''
              ) : (
                <span className="flex justify-end gap-1">
                  {b.verification !== 'verified' && (
                    <Button size="sm" onClick={() => set(b.id, 'verified', 'Business documents checked')}>
                      Verify
                    </Button>
                  )}
                  {b.verification === 'pending' && (
                    <Button size="sm" variant="ghost" onClick={() => set(b.id, 'rejected', 'Documents incomplete')}>
                      Reject
                    </Button>
                  )}
                  {b.verification === 'verified' && (
                    <Button size="sm" variant="ghost" onClick={() => set(b.id, 'suspended', 'Suspended pending investigation')}>
                      Suspend
                    </Button>
                  )}
                </span>
              ),
            ],
          }))}
        />
      </Panel>
    </>
  )
}

export function Discrepancies() {
  const data = useData()
  const { biz } = useMe()
  const run = useRun()
  const losses = useMemo(() => data.events.filter((e) => e.type === 'loss-recorded').reverse(), [data.events])
  const corrections = useMemo(() => data.events.filter((e) => e.type === 'correction').reverse(), [data.events])
  const [target, setTarget] = useState<string | null>(null)
  const [note, setNote] = useState('')
  return (
    <>
      <PageHeader
        title="Discrepancies"
        lede="Transit shortfalls, samples and losses recorded across the network. Admins never edit an event; a correction is a new, attributable event that points at the original."
      />
      <div className="grid gap-6">
        <Panel title="Losses and samples" aside={grams(losses.reduce((a, e) => a + (e.grams ?? 0), 0))} pad={false}>
          {losses.map((e) => (
            <div key={e.id} className="border-b border-graphite-200/60 px-4 py-3 text-sm last:border-0">
              <div className="flex flex-wrap items-center gap-2">
                <RecordLink id={e.subjectId} />
                <span className="num font-semibold">{grams(e.grams ?? 0)}</span>
                <span className="text-graphite-700">{String(e.data.reason)}</span>
                <span className="text-xs text-graphite-600">
                  {fmtDate(e.at)}, <BizName id={e.actorId} />
                </span>
                <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setTarget(target === e.id ? null : e.id)}>
                  Record correction
                </Button>
              </div>
              {target === e.id && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <input className={cx(inputCls, 'flex-1')} value={note} onChange={(ev) => setNote(ev.target.value)} placeholder="e.g. Reweighed at Dussu: actual shortfall 8 g, scale calibration error" />
                  <Button
                    onClick={() => {
                      const r = run((d) => op.recordCorrection(d, { eventId: e.id, adminId: biz.id, note }), 'Correction recorded as a new event')
                      if (r.ok) {
                        setTarget(null)
                        setNote('')
                      }
                    }}
                  >
                    Append correction
                  </Button>
                </div>
              )}
            </div>
          ))}
        </Panel>
        <Panel title="Corrections on record">
          <EventTimeline events={corrections} showSubject />
        </Panel>
      </div>
    </>
  )
}

export function Moderation() {
  const data = useData()
  const { biz } = useMe()
  const run = useRun()
  const listings = Object.values(data.listings)
  return (
    <>
      <PageHeader title="Marketplace listings" lede="Every listing on the network with its linked package. Pause a listing that is under investigation." />
      <Panel pad={false}>
        <Table
          head={['Listing', 'Seller', 'Package', 'Grade', 'Asking', 'Available', 'Status', '']}
          numeric={[4, 5]}
          rows={listings.map((l) => {
            const p = data.packages[l.packageId]
            const b = data.batches[p.batchId]
            return {
              key: l.id,
              cells: [
                <Link to={`/market/${l.id}`} className="font-medium hover:text-burgundy-800">
                  {l.title}
                </Link>,
                <BizName id={l.sellerId} />,
                <RecordLink id={p.id} />,
                <EvidenceBadge level={b.evidence} grade={b.declaredGrade} />,
                `${inr(l.askingPerGram)}/g`,
                grams(p.grams),
                <StatusPill status={l.status} />,
                l.status === 'sold-out' ? (
                  ''
                ) : (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => run((d) => op.setListingStatus(d, { listingId: l.id, actorId: biz.id, status: l.status === 'active' ? 'paused' : 'active' }), 'Listing updated')}
                  >
                    {l.status === 'active' ? 'Pause' : 'Resume'}
                  </Button>
                ),
              ],
            }
          })}
        />
      </Panel>
    </>
  )
}

const priceKinds: { k: PriceKind; label: string; note: string }[] = [
  { k: 'reference', label: 'Reference', note: 'Benchmark from a stated method' },
  { k: 'asking', label: 'Asking', note: 'What sellers ask, public' },
  { k: 'quoted', label: 'Quoted', note: 'Private to buyer and seller' },
  { k: 'agreed', label: 'Agreed', note: 'Confirmed orders, confidential' },
]

export function Prices() {
  const data = useData()
  const [k, setK] = useState<PriceKind>('agreed')
  const rows = data.prices.filter((p) => p.kind === k).sort((a, b) => (a.date < b.date ? 1 : -1))
  return (
    <>
      <PageHeader
        title="Price records"
        lede="Four kinds of price are kept apart. Admins can see all of them; public visitors only see reference and asking prices."
      />
      <div className="mb-3 flex flex-wrap gap-1" role="tablist">
        {priceKinds.map((p) => (
          <button
            key={p.k}
            role="tab"
            aria-selected={k === p.k}
            onClick={() => setK(p.k)}
            className={cx('rounded-md px-3 py-1.5 text-left text-sm', k === p.k ? 'bg-burgundy-800 text-ivory-50' : 'text-graphite-700 hover:bg-graphite-200/60')}
          >
            <span className="font-medium">{p.label}</span>
            <span className={cx('block text-xs', k === p.k ? 'text-burgundy-200' : 'text-graphite-600')}>{p.note}</span>
          </button>
        ))}
      </div>
      <Panel pad={false}>
        <Table
          head={['Date', 'Grade', 'Price', 'Quantity', 'Source', 'Visibility', 'Ref']}
          numeric={[2, 3]}
          rows={rows.map((p) => ({
            key: p.id,
            cells: [
              fmtDate(p.date),
              p.grade,
              `${inr(p.perGram)}/g`,
              grams(p.quantityGrams),
              <span className="text-graphite-700">{p.source}</span>,
              p.visibility === 'public' ? <Pill>Public</Pill> : <Pill t="red">Parties only</Pill>,
              <span className="font-mono text-[11px] text-graphite-600">{p.ref ?? ''}</span>,
            ],
          }))}
        />
      </Panel>
    </>
  )
}

export function Audit() {
  const data = useData()
  const log = [...data.audit].reverse()
  return (
    <>
      <PageHeader title="Audit log" lede="Administrative actions and account changes, append-only. Traceability events have their own history on each record and on the ledger." />
      <Panel pad={false}>
        <Table
          head={['When', 'Actor', 'Action', 'Target', 'Detail']}
          rows={log.map((a) => ({
            key: a.id,
            cells: [
              fmtDateTime(a.at),
              <BizName id={a.actorId} />,
              <span className="font-mono text-[12px]">{a.action}</span>,
              a.target.startsWith('SC-') || a.target.startsWith('PKG-') ? <RecordLink id={a.target} /> : <span className="font-mono text-[12px]">{a.target}</span>,
              <span className="text-graphite-700">{a.detail}</span>,
            ],
          }))}
        />
      </Panel>
    </>
  )
}
