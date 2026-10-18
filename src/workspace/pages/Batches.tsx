import { useMemo, useState } from 'react'
import { useData } from '../../store/store'
import { fmtDate, grams } from '../../domain/selectors'
import type { BatchStatus } from '../../domain/types'
import { cx, EvidenceBadge, StatusPill } from '../../ui/primitives'
import { BizName, PageHeader, Panel, RecordLink, Table } from '../components'
import { useMe } from '../lib/hooks'

const filters: ('all' | BatchStatus)[] = ['all', 'pending-review', 'approved', 'in-transit', 'processed', 'split', 'rejected']

/** Farmer: their own batches. Admin: every batch on the network. */
export default function Batches() {
  const data = useData()
  const { biz } = useMe()
  const [f, setF] = useState<(typeof filters)[number]>('all')
  const all = useMemo(
    () =>
      Object.values(data.batches)
        .filter((b) => biz.role === 'admin' || b.growerId === biz.id)
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [data.batches, biz],
  )
  const rows = all.filter((b) => f === 'all' || b.status === f)
  const reasonFor = (id: string) => data.events.find((e) => e.subjectId === id && e.type === 'rejected')?.data.reason

  return (
    <>
      <PageHeader
        title={biz.role === 'admin' ? 'All batches' : 'My batches'}
        lede={biz.role === 'admin' ? 'Every batch registered on the network, whoever holds it now.' : 'Everything you have registered, including where it is now.'}
      />
      <div className="mb-3 flex flex-wrap gap-1" role="tablist" aria-label="Filter by status">
        {filters.map((s) => {
          const n = s === 'all' ? all.length : all.filter((b) => b.status === s).length
          return (
            <button
              key={s}
              role="tab"
              aria-selected={f === s}
              onClick={() => setF(s)}
              className={cx('rounded-full px-3 py-1 text-sm', f === s ? 'bg-burgundy-800 text-ivory-50' : 'text-graphite-700 hover:bg-graphite-200/60')}
            >
              {s === 'all' ? 'All' : s.replace('-', ' ')} <span className="num opacity-60">{n}</span>
            </button>
          )
        })}
      </div>
      <Panel pad={false}>
        <Table
          head={['Batch', 'Origin', 'Harvest', 'Registered', 'Grade', 'Status', 'Custodian']}
          numeric={[3]}
          empty="No batches match this filter."
          rows={rows.map((b) => ({
            key: b.id,
            cells: [
              <RecordLink id={b.id} />,
              `${b.village}, ${b.district}`,
              fmtDate(b.harvestDate),
              grams(b.initialGrams),
              <EvidenceBadge level={b.evidence} grade={b.declaredGrade} />,
              <span>
                <StatusPill status={b.status} />
                {b.status === 'rejected' && <span className="mt-1 block max-w-64 text-xs text-graphite-600">{reasonFor(b.id)}</span>}
              </span>,
              <BizName id={b.custodianId} />,
            ],
          }))}
        />
      </Panel>
    </>
  )
}
