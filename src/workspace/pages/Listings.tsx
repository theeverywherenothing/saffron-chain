import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../../store/store'
import * as op from '../../domain/ops'
import { grams, holdings, inr, latestReference } from '../../domain/selectors'
import { Button, cx, EvidenceBadge, inputCls, StatusPill } from '../../ui/primitives'
import { PageHeader, Panel, RecordLink } from '../components'
import { ListingForm } from '../actions'
import { useMe, useRun } from '../lib/hooks'

export default function Listings() {
  const data = useData()
  const { biz } = useMe()
  const mine = useMemo(() => Object.values(data.listings).filter((l) => l.sellerId === biz.id), [data.listings, biz.id])
  const unlisted = useMemo(() => holdings(data, biz.id).packages.filter((p) => p.status === 'in-stock' && p.grams > 0), [data, biz.id])
  const [creating, setCreating] = useState<string | null>(null)

  return (
    <>
      <PageHeader
        title="Listings"
        lede="Each listing sells from one package you hold. Its available quantity is the package's stock, so you can never offer more than you have."
      />

      {unlisted.length > 0 && (
        <Panel title="Ready to list" aside={`${unlisted.length} packages in stock`} className="mb-6" pad={false}>
          {unlisted.map((p) => (
            <div key={p.id} className="border-b border-graphite-200/60 last:border-0">
              <div className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
                <RecordLink id={p.id} />
                <span className="num">{grams(p.grams)}</span>
                <span className="text-graphite-600">{p.packagingType}</span>
                <EvidenceBadge level={data.batches[p.batchId].evidence} grade={data.batches[p.batchId].declaredGrade} />
                <Button size="sm" variant={creating === p.id ? 'ghost' : 'primary'} className="ml-auto" onClick={() => setCreating(creating === p.id ? null : p.id)}>
                  {creating === p.id ? 'Close' : 'Create listing'}
                </Button>
              </div>
              {creating === p.id && (
                <div className="border-t border-graphite-200/60 bg-ivory-100/60 px-4 py-4">
                  <ListingForm packageId={p.id} onDone={() => setCreating(null)} />
                </div>
              )}
            </div>
          ))}
        </Panel>
      )}

      <Panel title="Your listings" pad={false}>
        {mine.length === 0 && <p className="px-4 py-5 text-sm text-graphite-600">No listings yet.</p>}
        {mine.map((l) => (
          <ListingRow key={l.id} id={l.id} />
        ))}
      </Panel>
    </>
  )
}

function ListingRow({ id }: { id: string }) {
  const data = useData()
  const { biz } = useMe()
  const run = useRun()
  const l = data.listings[id]
  const p = data.packages[l.packageId]
  const b = data.batches[p.batchId]
  const ref = latestReference(data, b.declaredGrade)
  const [price, setPrice] = useState(String(l.askingPerGram))
  const sold = Object.values(data.orders).filter((o) => o.listingId === id).reduce((a, o) => a + o.grams, 0)
  return (
    <div className={cx('grid gap-3 border-b border-graphite-200/60 px-4 py-4 last:border-0 md:grid-cols-[1fr_auto]', l.status !== 'active' && 'bg-graphite-200/20')}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/market/${l.id}`} className="font-semibold text-graphite-900 hover:text-burgundy-800">
            {l.title}
          </Link>
          <StatusPill status={l.status} />
          <EvidenceBadge level={b.evidence} grade={b.declaredGrade} />
        </div>
        <p className="mt-1 text-sm text-graphite-600">
          <RecordLink id={p.id} />, {grams(p.grams)} available, min order {grams(l.minOrderGrams)}, {grams(sold)} sold
        </p>
        <p className="num mt-1 text-sm">
          Asking <strong>{inr(l.askingPerGram)}/g</strong>
          {ref && <span className="text-graphite-600"> against a reference of {inr(ref.perGram)}/g</span>}
        </p>
      </div>
      {l.status !== 'sold-out' && (
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1 text-sm">
            <span className="sr-only">New asking price</span>₹
            <input type="number" min={1} className={cx(inputCls, 'h-8 w-20')} value={price} onChange={(e) => setPrice(e.target.value)} />
            /g
          </label>
          <Button size="sm" variant="secondary" disabled={Number(price) === l.askingPerGram} onClick={() => run((d) => op.updateAskingPrice(d, { listingId: id, actorId: biz.id, perGram: Number(price) }), 'Asking price updated')}>
            Update price
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => run((d) => op.setListingStatus(d, { listingId: id, actorId: biz.id, status: l.status === 'active' ? 'paused' : 'active' }), l.status === 'active' ? 'Listing paused' : 'Listing resumed')}
          >
            {l.status === 'active' ? 'Pause' : 'Resume'}
          </Button>
        </div>
      )}
    </div>
  )
}
