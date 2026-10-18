import { useMemo } from 'react'
import { useData } from '../../store/store'
import { fmtDate, fmtDateTime, grams, holdings, pendingTransfersFor } from '../../domain/selectors'
import { StatusPill } from '../../ui/primitives'
import { BizName, PageHeader, Panel, RecordLink, Table } from '../components'
import { ConfirmReceipt, TransferForm, TransferLine } from '../actions'
import { useMe } from '../lib/hooks'

export default function Transfers() {
  const data = useData()
  const { biz } = useMe()
  const { incoming, outgoing } = useMemo(() => pendingTransfersFor(data, biz.id), [data, biz.id])
  const history = useMemo(
    () =>
      Object.values(data.transfers)
        .filter((t) => t.status !== 'pending' && (t.fromId === biz.id || t.toId === biz.id))
        .sort((a, b) => (a.initiatedAt < b.initiatedAt ? 1 : -1)),
    [data.transfers, biz.id],
  )
  const movable = useMemo(() => {
    const h = holdings(data, biz.id)
    const busy = new Set([...incoming, ...outgoing].map((t) => t.subjectId))
    return [
      ...h.batches.filter((b) => ['approved', 'processed'].includes(b.status) && b.grams > 0),
      ...h.packages.filter((p) => p.status === 'in-stock' && p.grams > 0),
    ].filter((u) => !busy.has(u.id))
  }, [data, biz.id, incoming, outgoing])

  return (
    <>
      <PageHeader
        title="Custody transfers"
        lede="A transfer takes two steps. The sender dispatches, then the receiver weighs what arrived and confirms. Only the confirmation changes custody and goes on the ledger; any shortfall is recorded as a loss."
      />
      <div className="grid gap-6">
        <Panel title="Incoming" aside={`${incoming.length} waiting for you`} pad={false}>
          {incoming.length === 0 && <p className="px-4 py-5 text-sm text-graphite-600">Nothing on its way to you.</p>}
          {incoming.map((t) => (
            <div key={t.id} className="grid gap-3 border-b border-graphite-200/60 px-4 py-4 last:border-0">
              <div className="flex flex-wrap items-baseline gap-2">
                <TransferLine t={t} />
                <span className="text-xs text-graphite-600">dispatched {fmtDateTime(t.initiatedAt)}</span>
              </div>
              <ConfirmReceipt t={t} />
            </div>
          ))}
        </Panel>

        <Panel title="Outgoing, awaiting confirmation" pad={false}>
          {outgoing.length === 0 && <p className="px-4 py-5 text-sm text-graphite-600">No open dispatches.</p>}
          {outgoing.map((t) => (
            <div key={t.id} className="grid gap-3 border-b border-graphite-200/60 px-4 py-4 last:border-0">
              <div className="flex flex-wrap items-baseline gap-2">
                <TransferLine t={t} />
                <span className="text-xs text-graphite-600">dispatched {fmtDateTime(t.initiatedAt)}</span>
              </div>
              <ConfirmReceipt t={t} />
            </div>
          ))}
        </Panel>

        {biz.role !== 'buyer' && biz.role !== 'admin' && (
          <Panel title="Dispatch stock" aside={`${movable.length} records ready to move`} pad={false}>
            {movable.length === 0 && <p className="px-4 py-5 text-sm text-graphite-600">Nothing in your custody can move right now.</p>}
            {movable.map((u) => (
              <div key={u.id} className="flex flex-wrap items-end justify-between gap-3 border-b border-graphite-200/60 px-4 py-4 last:border-0">
                <div className="text-sm">
                  <RecordLink id={u.id} /> <span className="num ml-1">{grams(u.grams)}</span>
                  <span className="ml-2">
                    <StatusPill status={u.status} />
                  </span>
                </div>
                <TransferForm unitId={u.id} />
              </div>
            ))}
          </Panel>
        )}

        <Panel title="Settled transfers" pad={false}>
          <Table
            head={['Record', 'From', 'To', 'Sent', 'Received', 'Date', 'Status']}
            numeric={[3, 4]}
            rows={history.map((t) => ({
              key: t.id,
              tone: t.receivedGrams !== undefined && t.receivedGrams < t.grams ? 'alert' : undefined,
              cells: [
                <RecordLink id={t.subjectId} />,
                <BizName id={t.fromId} />,
                <BizName id={t.toId} />,
                grams(t.grams),
                t.receivedGrams !== undefined ? grams(t.receivedGrams) : '—',
                fmtDate(t.confirmedAt ?? t.initiatedAt),
                <StatusPill status={t.status} />,
              ],
            }))}
          />
        </Panel>
      </div>
    </>
  )
}
