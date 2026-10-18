import { useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { gsap, prefersReducedMotion, useGSAP } from '../../gsap'
import { useData } from '../../store/store'
import * as op from '../../domain/ops'
import { getUnit } from '../../domain/ops'
import { childrenOf, fmtDate, grams, historyFor, inr, lineage } from '../../domain/selectors'
import { Button, cx, DemoTag, EvidenceBadge, Empty, Hash, inputCls, Pill, Qr, StatusPill } from '../../ui/primitives'
import { BizName, EventTimeline, Panel, ReconTable, RecordLink } from '../components'
import { ConfirmReceipt, GradeForm, ListingForm, LossForm, SplitTool, TransferForm } from '../actions'
import { useMe, useRun } from '../lib/hooks'

export default function Record() {
  const { id = '' } = useParams()
  const data = useData()
  const unit = getUnit(data, id)
  const statusRef = useRef<HTMLDivElement>(null)

  // Flash the status line when it changes as a result of an action.
  useGSAP(
    () => {
      if (prefersReducedMotion() || !statusRef.current) return
      gsap.fromTo(statusRef.current, { backgroundColor: 'rgba(233,162,59,0.35)' }, { backgroundColor: 'rgba(233,162,59,0)', duration: 1.2, ease: 'power2.out' })
    },
    { dependencies: [unit?.status, unit?.custodianId, unit?.grams] },
  )

  const chain = useMemo(() => lineage(data, id), [data, id])
  const history = useMemo(() => historyFor(data, id), [data, id])
  const kids = useMemo(() => childrenOf(data, id), [data, id])

  if (!unit) {
    return (
      <Empty title={`No record called ${id}`}>
        Batch IDs look like <span className="font-mono">SC-2025-014</span>, package IDs like <span className="font-mono">PKG-2025-014-A</span>.
      </Empty>
    )
  }
  const batch = data.batches[unit.kind === 'batch' ? unit.id : unit.batchId]
  const listing = Object.values(data.listings).find((l) => l.packageId === unit.id)
  const quality = data.quality.filter((q) => q.batchId === batch.id)

  return (
    <>
      <nav aria-label="Lineage" className="mb-3 flex flex-wrap items-center gap-1 text-sm text-graphite-600">
        <span>Lineage</span>
        {chain.map((u) => (
          <span key={u.id} className="flex items-center gap-1">
            <ChevronRight className="size-3.5" aria-hidden />
            {u.id === id ? <span className="font-mono text-[12px] font-semibold text-graphite-900">{u.id}</span> : <RecordLink id={u.id} />}
          </span>
        ))}
      </nav>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-graphite-200 pb-5">
        <div>
          <p className="text-sm text-graphite-600">{unit.kind === 'batch' ? 'Source batch' : `Package from ${unit.parentId}`}</p>
          <h1 className="mt-0.5 font-mono text-3xl font-semibold tracking-tight text-burgundy-900">{unit.id}</h1>
          <div ref={statusRef} className="-mx-1 mt-2 flex flex-wrap items-center gap-2 rounded px-1 py-0.5">
            <StatusPill status={unit.status} />
            <EvidenceBadge level={batch.evidence} grade={batch.declaredGrade} />
            <span className="text-sm text-graphite-700">
              <span className="num font-semibold">{grams(unit.grams)}</span> held by <BizName id={unit.custodianId} className="font-medium" />
            </span>
            <DemoTag />
          </div>
        </div>
        <Link to={`/verify/${unit.id}`} className="text-sm text-burgundy-800 underline underline-offset-2">
          Open public verification page
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="grid content-start gap-6">
          <Actions unitId={unit.id} />
          <Panel title="History" aside={`${history.length} events, inherited from ${chain.length > 1 ? 'parent records' : 'this batch'}`}>
            <EventTimeline events={history} showSubject={chain.length > 1} />
          </Panel>
        </div>

        <div className="grid content-start gap-6">
          <Panel title="Record">
            <dl className="grid grid-cols-[8rem_1fr] gap-x-3 gap-y-1.5 text-sm">
              <Row k="Origin">
                {batch.village}, {batch.district}
              </Row>
              <Row k="Grower">
                <BizName id={batch.growerId} />
              </Row>
              <Row k="Harvest">{fmtDate(batch.harvestDate)}</Row>
              {unit.kind === 'batch' ? (
                <Row k="Registered">{grams(unit.initialGrams)}</Row>
              ) : (
                <>
                  <Row k="Net at packing">{grams(unit.netGrams)}</Row>
                  <Row k="Packaging">{unit.packagingType}</Row>
                  <Row k="Packed">{fmtDate(unit.packagedAt)}</Row>
                </>
              )}
              <Row k="Holds now">{grams(unit.grams)}</Row>
              {listing && (
                <Row k="Listing">
                  <Link to={`/market/${listing.id}`} className="text-burgundy-800 underline underline-offset-2">
                    {listing.title}
                  </Link>{' '}
                  at {inr(listing.askingPerGram)}/g <StatusPill status={listing.status} />
                </Row>
              )}
              {batch.notes && <Row k="Notes">{batch.notes}</Row>}
            </dl>
          </Panel>

          {unit.kind === 'package' && (
            <Panel title="QR verification">
              <div className="flex items-center gap-4">
                <Qr id={unit.id} size={112} />
                <p className="text-sm text-graphite-700">
                  Printed on the package. Anyone can scan it to see this record's public history, without an account.
                </p>
              </div>
            </Panel>
          )}

          <Panel title="Quantity reconciliation">
            <ReconTable unitId={unit.id} />
          </Panel>

          {kids.length > 0 && (
            <Panel title="Child packages" pad={false}>
              <ul>
                {kids.map((k) => (
                  <li key={k.id} className="flex items-center gap-3 border-b border-graphite-200/60 px-4 py-2 text-sm last:border-0">
                    <RecordLink id={k.id} />
                    <span className="num">{grams(k.netGrams)}</span>
                    <span className="text-graphite-600">
                      <BizName id={k.custodianId} />
                    </span>
                    <span className="ml-auto">
                      <StatusPill status={k.status} />
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <Panel title="Evidence" pad={false}>
            {quality.map((q) => (
              <div key={q.id} className="border-b border-graphite-200/60 px-4 py-3 text-sm">
                <div className="flex items-center gap-2">
                  <EvidenceBadge level={q.level} grade={q.grade} />
                  <span className="text-xs text-graphite-600">{fmtDate(q.at)}</span>
                </div>
                <p className="mt-1 text-graphite-700">
                  {q.method}
                  {q.lab && `, ${q.lab}`}
                </p>
                {(q.crocin || q.moisturePct) && (
                  <p className="num mt-1 font-mono text-[12px] text-graphite-600">
                    {q.crocin && `crocin ${q.crocin}  safranal ${q.safranal}  picrocrocin ${q.picrocrocin}  `}
                    {q.moisturePct && `moisture ${q.moisturePct}%`}
                  </p>
                )}
              </div>
            ))}
            <ul>
              {batch.documents.map((doc) => (
                <li key={doc.id} className="flex items-center gap-2 border-b border-graphite-200/60 px-4 py-2 text-sm last:border-0">
                  <span className="flex-1">{doc.name}</span>
                  <Hash value={doc.hash} n={6} className="text-graphite-600" />
                </li>
              ))}
            </ul>
            <p className="px-4 py-2 text-xs text-graphite-600">Only document hashes are stored here; the files themselves are simulated.</p>
          </Panel>
        </div>
      </div>
    </>
  )
}

function Row({ k, children }: { k: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-graphite-600">{k}</dt>
      <dd className="text-graphite-900">{children}</dd>
    </>
  )
}

function ActionBlock({ title, note, children, defaultOpen = false }: { title: string; note?: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-graphite-200/70 last:border-0">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-2 px-4 py-3 text-left">
        <ChevronRight className={cx('size-4 text-graphite-400 transition-transform', open && 'rotate-90')} aria-hidden />
        <span className="text-sm font-semibold text-graphite-900">{title}</span>
        {note && <span className="text-xs text-graphite-600">{note}</span>}
      </button>
      {open && <div className="px-4 pb-4 pl-10">{children}</div>}
    </div>
  )
}

/** What the current persona can do to this record right now. */
function Actions({ unitId }: { unitId: string }) {
  const data = useData()
  const { biz } = useMe()
  const run = useRun()
  const [reason, setReason] = useState('')
  const u = getUnit(data, unitId)!
  const pending = Object.values(data.transfers).find((t) => t.subjectId === unitId && t.status === 'pending')
  const isCustodian = u.custodianId === biz.id
  const blocks: ReactNode[] = []

  if (biz.role === 'admin' && u.kind === 'batch' && u.status === 'pending-review') {
    blocks.push(
      <ActionBlock key="review" title="Review submission" note="Approval anchors the registration" defaultOpen>
        <div className="flex flex-wrap items-end gap-2">
          <Button onClick={() => run((d) => op.reviewBatch(d, { batchId: unitId, reviewerId: biz.id, decision: 'approve' }), `${unitId} approved`)}>Approve</Button>
          <input className={cx(inputCls, 'w-72')} placeholder="Reason, required to reject" value={reason} onChange={(e) => setReason(e.target.value)} />
          <Button variant="secondary" onClick={() => run((d) => op.reviewBatch(d, { batchId: unitId, reviewerId: biz.id, decision: 'reject', reason }), `${unitId} rejected`)}>
            Reject
          </Button>
        </div>
      </ActionBlock>,
    )
  }
  if (pending && (pending.toId === biz.id || pending.fromId === biz.id)) {
    blocks.push(
      <ActionBlock key="pending" title={pending.toId === biz.id ? 'Confirm receipt' : 'Transfer in progress'} note={`${grams(pending.grams)} dispatched`} defaultOpen>
        <ConfirmReceipt t={pending} />
      </ActionBlock>,
    )
  }
  if (isCustodian && !pending && u.grams > 0) {
    const canMove = u.kind === 'batch' ? ['approved', 'processed'].includes(u.status) : u.status === 'in-stock'
    if (biz.role === 'processor' && u.kind === 'batch' && ['approved', 'processed'].includes(u.status)) {
      blocks.push(
        <ActionBlock key="grade" title={u.status === 'processed' ? 'Re-grade' : 'Record grading'} note="Moves the grade from declared towards verified" defaultOpen={u.status === 'approved'}>
          <GradeForm batchId={unitId} />
        </ActionBlock>,
      )
    }
    if ((u.kind === 'batch' && u.status === 'processed') || (u.kind === 'package' && u.status === 'in-stock')) {
      blocks.push(
        <ActionBlock key="split" title="Split into packages" note="Children keep a link to this record" defaultOpen={u.kind === 'batch'}>
          <SplitTool unitId={unitId} />
        </ActionBlock>,
      )
    }
    if (u.kind === 'package' && u.status === 'in-stock' && (biz.role === 'wholesaler' || biz.role === 'retailer')) {
      blocks.push(
        <ActionBlock key="list" title="List on the marketplace" defaultOpen>
          <ListingForm packageId={unitId} />
        </ActionBlock>,
      )
    }
    if (canMove) {
      blocks.push(
        <ActionBlock key="move" title="Dispatch to another participant" note="Custody changes when they confirm">
          <TransferForm unitId={unitId} />
        </ActionBlock>,
      )
      blocks.push(
        <ActionBlock key="loss" title="Record a loss or sample" note="Never a silent edit">
          <LossForm unitId={unitId} />
        </ActionBlock>,
      )
    }
  }

  return (
    <Panel title="Actions" aside={isCustodian ? <Pill t="gold">You hold this</Pill> : undefined} pad={false}>
      {blocks.length ? (
        blocks
      ) : (
        <p className="px-4 py-4 text-sm text-graphite-600">
          {isCustodian ? 'Nothing to do on this record right now.' : <>Only the custodian, <BizName id={u.custodianId} />, can act on this record.</>}
          {u.kind === 'batch' && u.status === 'approved' && biz.role === 'farmer' && ' Batches cannot be listed directly; a processor packages them first.'}
        </p>
      )}
    </Panel>
  )
}
