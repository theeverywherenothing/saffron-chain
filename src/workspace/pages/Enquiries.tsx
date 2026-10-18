import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../../store/store'
import * as op from '../../domain/ops'
import { fmtDate, grams, inr } from '../../domain/selectors'
import type { Enquiry } from '../../domain/types'
import { Button, cx, inputCls, StatusPill } from '../../ui/primitives'
import { BizName, PageHeader, Panel } from '../components'
import { useMe, useRun } from '../lib/hooks'

/** Sellers answer enquiries with quotes; buyers see their own enquiries and the quotes they received. */
export default function Enquiries() {
  const data = useData()
  const { biz } = useMe()
  const isBuyer = biz.role === 'buyer'
  const list = useMemo(
    () =>
      Object.values(data.enquiries)
        .filter((e) => (isBuyer ? e.buyerId === biz.id : data.listings[e.listingId]?.sellerId === biz.id))
        .sort((a, b) => (a.status === 'open' ? -1 : b.status === 'open' ? 1 : a.createdAt < b.createdAt ? 1 : -1)),
    [data, biz.id, isBuyer],
  )

  return (
    <>
      <PageHeader
        title={isBuyer ? 'My enquiries' : 'Enquiries'}
        lede={
          isBuyer
            ? 'Questions and quote requests you sent. When a seller quotes, ordering that listing uses the quoted price.'
            : 'Buyer questions and quote requests. A quote is private to you and the buyer; ordering then uses the quoted price.'
        }
        actions={
          isBuyer && (
            <Link to="/market" className="inline-flex h-10 items-center rounded-md bg-burgundy-800 px-4 text-sm font-medium text-ivory-50 hover:bg-burgundy-700">
              Browse the marketplace
            </Link>
          )
        }
      />
      <Panel pad={false}>
        {list.length === 0 && <p className="px-4 py-6 text-sm text-graphite-600">No enquiries yet.</p>}
        {list.map((e) => (
          <EnquiryRow key={e.id} e={e} isBuyer={isBuyer} />
        ))}
      </Panel>
    </>
  )
}

function EnquiryRow({ e, isBuyer }: { e: Enquiry; isBuyer: boolean }) {
  const data = useData()
  const { biz } = useMe()
  const run = useRun()
  const l = data.listings[e.listingId]
  const [price, setPrice] = useState(String(l ? Math.round(l.askingPerGram * 0.96) : ''))
  const [reply, setReply] = useState('')
  if (!l) return null
  return (
    <article className={cx('border-b border-graphite-200/60 px-4 py-4 last:border-0', e.status === 'closed' && 'opacity-70')}>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-mono text-[12px] text-graphite-600">{e.id}</span>
        <StatusPill status={e.status} />
        <span className="font-semibold">{isBuyer ? <BizName id={l.sellerId} /> : <BizName id={e.buyerId} />}</span>
        <span className="text-graphite-600">
          about{' '}
          <Link to={`/market/${l.id}`} className="underline underline-offset-2">
            {l.title}
          </Link>
          , {grams(e.grams)}
        </span>
        <span className="ml-auto text-xs text-graphite-600">{fmtDate(e.createdAt)}</span>
      </div>
      <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-graphite-800">{e.message}</p>
      {e.status !== 'open' && e.quotePerGram && (
        <div className="mt-3 max-w-3xl border-l-2 border-saffron-500 pl-3 text-sm">
          <p className="num font-semibold">
            Quoted {inr(e.quotePerGram)}/g <span className="font-normal text-graphite-600">(asking {inr(l.askingPerGram)}/g)</span>
          </p>
          {e.reply && <p className="text-graphite-700">{e.reply}</p>}
        </div>
      )}
      {isBuyer && e.status === 'quoted' && l.status === 'active' && (
        <Link to={`/market/${l.id}`} className="mt-3 inline-block text-sm font-semibold text-burgundy-800 underline underline-offset-2">
          Order at the quoted price
        </Link>
      )}
      {!isBuyer && e.status === 'open' && (
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="grid gap-1 text-sm">
            <span className="text-xs text-graphite-600">Quote (₹/g)</span>
            <input type="number" min={1} className={cx(inputCls, 'w-24')} value={price} onChange={(ev) => setPrice(ev.target.value)} />
          </label>
          <label className="grid flex-1 gap-1 text-sm">
            <span className="text-xs text-graphite-600">Reply</span>
            <input className={inputCls} value={reply} onChange={(ev) => setReply(ev.target.value)} placeholder="Moisture is 9.5%, lab report on the record." />
          </label>
          <Button onClick={() => run((d) => op.quoteEnquiry(d, { enquiryId: e.id, sellerId: biz.id, perGram: Number(price), reply: reply || 'Quote attached.' }), 'Quote sent')}>
            Send quote
          </Button>
          <Button variant="ghost" onClick={() => run((d) => op.closeEnquiry(d, { enquiryId: e.id }), 'Enquiry closed')}>
            Close
          </Button>
        </div>
      )}
    </article>
  )
}
