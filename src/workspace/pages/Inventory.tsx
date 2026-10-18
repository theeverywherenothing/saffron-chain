import { useMemo } from 'react'
import { useData } from '../../store/store'
import { availableGrams, fmtDate, grams, holdings, reconcile } from '../../domain/selectors'
import { EvidenceBadge, Pill, StatusPill } from '../../ui/primitives'
import { PageHeader, Panel, RecordLink, Table } from '../components'
import { useMe } from '../lib/hooks'

export default function Inventory() {
  const data = useData()
  const { biz } = useMe()
  const held = useMemo(() => holdings(data, biz.id), [data, biz.id])
  const moves = useMemo(
    () => data.movements.filter((m) => m.holderId === biz.id).slice(-25).reverse(),
    [data.movements, biz.id],
  )
  const live = (g: number) => g > 0

  return (
    <>
      <PageHeader
        title="Inventory"
        lede={`${grams(availableGrams(data, biz.id))} currently held by ${biz.name}. Every change below is an explicit movement, so each record reconciles.`}
      />
      <div className="grid gap-6">
        <Panel title="Batches" pad={false}>
          <Table
            head={['Batch', 'Origin', 'Grade', 'Status', 'Holds', 'Reconciles']}
            numeric={[4]}
            empty="No batches in your custody."
            rows={held.batches.map((b) => ({
              key: b.id,
              tone: live(b.grams) ? undefined : 'muted',
              cells: [
                <RecordLink id={b.id} />,
                `${b.village}, ${b.district}`,
                <EvidenceBadge level={b.evidence} grade={b.declaredGrade} />,
                <StatusPill status={b.status} />,
                grams(b.grams),
                reconcile(data, b.id).balanced ? <Pill t="green">Yes</Pill> : <Pill t="red">No</Pill>,
              ],
            }))}
          />
        </Panel>
        <Panel title="Packages" pad={false}>
          <Table
            head={['Package', 'From batch', 'Packaging', 'Packed', 'Status', 'Holds']}
            numeric={[5]}
            empty="No packages in your custody."
            rows={held.packages.map((p) => ({
              key: p.id,
              tone: live(p.grams) ? undefined : 'muted',
              cells: [<RecordLink id={p.id} />, <RecordLink id={p.batchId} />, p.packagingType, fmtDate(p.packagedAt), <StatusPill status={p.status} />, grams(p.grams)],
            }))}
          />
        </Panel>
        <Panel title="Recent movements" aside="Additions positive, removals negative" pad={false}>
          <Table
            head={['When', 'Record', 'Movement', 'Reference', 'Grams']}
            numeric={[4]}
            rows={moves.map((m) => ({
              key: m.id,
              tone: m.kind === 'loss' || m.kind === 'sample' ? 'alert' : undefined,
              cells: [
                fmtDate(m.at),
                <RecordLink id={m.unitId} />,
                m.kind.replace('-', ' '),
                <span className="font-mono text-[11px] text-graphite-600">{m.ref.length > 32 ? `${m.ref.slice(0, 32)}…` : m.ref}</span>,
                <span className={m.grams < 0 ? 'text-stigma-600' : 'text-leaf-600'}>
                  {m.grams > 0 ? '+' : ''}
                  {m.grams.toLocaleString('en-IN')}
                </span>,
              ],
            }))}
          />
        </Panel>
      </div>
    </>
  )
}
