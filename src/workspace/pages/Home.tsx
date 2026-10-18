import { useMemo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../../store/store'
import { availableGrams, grams, holdings, inr, pendingTransfersFor, roleLabel } from '../../domain/selectors'
import { bizName } from '../../domain/ops'
import { Pill, StatusPill } from '../../ui/primitives'
import { AttentionItem, EventTimeline, PageHeader, Panel, Stat } from '../components'
import { useMe } from '../lib/hooks'

type Item = { key: string; to: string; text: ReactNode; tag?: ReactNode }

export default function Home() {
  const data = useData()
  const { persona, biz } = useMe()

  const { items, stats } = useMemo(() => {
    const items: Item[] = []
    const stats: { label: string; value: ReactNode; note?: ReactNode }[] = []
    const { incoming, outgoing } = pendingTransfersFor(data, biz.id)
    const held = holdings(data, biz.id)
    for (const t of incoming)
      items.push({ key: t.id, to: '/app/transfers', text: <>Confirm receipt of {t.subjectId} ({grams(t.grams)}) from {bizName(data, t.fromId)}</>, tag: <Pill t="blue">Incoming</Pill> })
    for (const t of outgoing)
      items.push({ key: t.id, to: '/app/transfers', text: <>{t.subjectId} is waiting for {bizName(data, t.toId)} to confirm receipt</>, tag: <Pill>Waiting</Pill> })

    const myListings = Object.values(data.listings).filter((l) => l.sellerId === biz.id)
    const myOrdersSold = Object.values(data.orders).filter((o) => o.sellerId === biz.id)
    const myOrdersBought = Object.values(data.orders).filter((o) => o.buyerId === biz.id)

    switch (biz.role) {
      case 'farmer': {
        const mine = Object.values(data.batches).filter((b) => b.growerId === biz.id)
        for (const b of mine.filter((b) => b.status === 'pending-review'))
          items.push({ key: b.id, to: `/app/record/${b.id}`, text: <>{b.id} is waiting for review</>, tag: <StatusPill status={b.status} /> })
        for (const b of mine.filter((b) => b.status === 'rejected'))
          items.push({ key: b.id, to: `/app/record/${b.id}`, text: <>{b.id} was rejected. Read the reviewer's reason.</>, tag: <StatusPill status={b.status} /> })
        for (const b of held.batches.filter((b) => b.status === 'approved'))
          items.push({ key: `d-${b.id}`, to: `/app/record/${b.id}`, text: <>{b.id} is approved and ready to hand to a collector</>, tag: <Pill t="gold">Ready</Pill> })
        stats.push(
          { label: 'Batches registered', value: mine.length },
          { label: 'Harvest registered', value: grams(mine.reduce((a, b) => a + b.initialGrams, 0)) },
          { label: 'Still in your custody', value: grams(availableGrams(data, biz.id)) },
          { label: 'Awaiting review', value: mine.filter((b) => b.status === 'pending-review').length },
        )
        break
      }
      case 'collector': {
        for (const b of held.batches.filter((b) => b.status === 'approved' && b.grams > 0))
          items.push({ key: `d-${b.id}`, to: `/app/record/${b.id}`, text: <>{b.id} ({grams(b.grams)}) is ready to send to a processor</>, tag: <Pill t="gold">Ready</Pill> })
        stats.push(
          { label: 'Batches held', value: held.batches.length },
          { label: 'Stock held', value: grams(availableGrams(data, biz.id)) },
          { label: 'Incoming transfers', value: incoming.length },
        )
        break
      }
      case 'processor': {
        for (const b of held.batches.filter((b) => b.status === 'approved'))
          items.push({ key: `g-${b.id}`, to: '/app/processing', text: <>Grade {b.id} ({grams(b.grams)}, declared {b.declaredGrade})</>, tag: <Pill t="gold">To grade</Pill> })
        for (const b of held.batches.filter((b) => b.status === 'processed'))
          items.push({ key: `s-${b.id}`, to: '/app/processing', text: <>Package {b.id} ({grams(b.grams)})</>, tag: <Pill t="gold">To package</Pill> })
        for (const p of held.packages.filter((p) => p.status === 'in-stock'))
          items.push({ key: `p-${p.id}`, to: `/app/record/${p.id}`, text: <>{p.id} ({grams(p.grams)}) is packed and ready to dispatch</>, tag: <Pill>Packed</Pill> })
        stats.push(
          { label: 'Batches on the floor', value: held.batches.filter((b) => b.grams > 0).length },
          { label: 'Packages in stock', value: held.packages.filter((p) => p.grams > 0).length },
          { label: 'Grading records', value: data.quality.filter((q) => q.recordedBy === biz.id).length },
        )
        break
      }
      case 'wholesaler':
      case 'retailer': {
        for (const p of held.packages.filter((p) => p.status === 'in-stock'))
          items.push({ key: `l-${p.id}`, to: '/app/listings', text: <>{p.id} ({grams(p.grams)}) is in stock but not listed</>, tag: <Pill t="gold">List it</Pill> })
        for (const e of Object.values(data.enquiries).filter((e) => e.status === 'open' && data.listings[e.listingId]?.sellerId === biz.id))
          items.push({ key: e.id, to: '/app/enquiries', text: <>{bizName(data, e.buyerId)} asked about {grams(e.grams)}</>, tag: <Pill t="gold">Enquiry</Pill> })
        for (const o of myOrdersSold.filter((o) => o.status === 'confirmed'))
          items.push({ key: o.id, to: '/app/orders', text: <>Dispatch order {o.id} ({grams(o.grams)}) to {bizName(data, o.buyerId)}</>, tag: <StatusPill status={o.status} /> })
        const revenue = myOrdersSold.reduce((a, o) => a + o.grams * o.agreedPerGram, 0)
        stats.push(
          { label: 'Stock held', value: grams(availableGrams(data, biz.id)) },
          { label: 'Active listings', value: myListings.filter((l) => l.status === 'active').length },
          { label: 'Orders received', value: myOrdersSold.length },
          { label: 'Sales value', value: inr(revenue), note: 'at agreed prices' },
        )
        break
      }
      case 'buyer': {
        for (const e of Object.values(data.enquiries).filter((e) => e.buyerId === biz.id && e.status === 'quoted'))
          items.push({ key: e.id, to: `/market/${e.listingId}`, text: <>Quote received: {inr(e.quotePerGram!)}/g for {grams(e.grams)}. Order to accept it.</>, tag: <Pill t="blue">Quoted</Pill> })
        for (const o of myOrdersBought.filter((o) => o.status === 'dispatched'))
          items.push({ key: o.id, to: '/app/orders', text: <>Order {o.id} is on its way. Confirm when it arrives.</>, tag: <StatusPill status={o.status} /> })
        stats.push(
          { label: 'Orders placed', value: myOrdersBought.length },
          { label: 'Bought', value: grams(myOrdersBought.reduce((a, o) => a + o.grams, 0)) },
          { label: 'Spent', value: inr(myOrdersBought.reduce((a, o) => a + o.grams * o.agreedPerGram, 0)) },
          { label: 'Open enquiries', value: Object.values(data.enquiries).filter((e) => e.buyerId === biz.id && e.status !== 'closed').length },
        )
        break
      }
      case 'admin': {
        for (const b of Object.values(data.batches).filter((b) => b.status === 'pending-review'))
          items.push({ key: b.id, to: '/app/review', text: <>Review {b.id} from {bizName(data, b.growerId)} ({grams(b.grams)})</>, tag: <StatusPill status={b.status} /> })
        for (const b of Object.values(data.businesses).filter((b) => b.verification === 'pending'))
          items.push({ key: b.id, to: '/app/accounts', text: <>Verify {b.name} ({roleLabel[b.role]}, {b.place})</>, tag: <Pill t="gold">Account</Pill> })
        const losses = data.events.filter((e) => e.type === 'loss-recorded')
        stats.push(
          { label: 'Participants', value: Object.keys(data.businesses).length },
          { label: 'Batches on record', value: Object.keys(data.batches).length },
          { label: 'Ledger blocks', value: data.ledger.length },
          { label: 'Documented losses', value: grams(losses.reduce((a, e) => a + (e.grams ?? 0), 0)), note: `${losses.length} events` },
        )
        break
      }
    }
    return { items, stats }
  }, [data, biz])

  const recent = useMemo(() => {
    const mine = new Set([...holdings(data, biz.id).batches.map((b) => b.id), ...holdings(data, biz.id).packages.map((p) => p.id)])
    return data.events
      .filter((e) => biz.role === 'admin' || e.actorId === biz.id || mine.has(e.subjectId) || e.data.to === biz.id)
      .sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : a.id < b.id ? 1 : -1))
      .slice(0, 8)
  }, [data, biz])

  return (
    <>
      <PageHeader
        title={biz.name}
        lede={
          <>
            {persona.name}, {roleLabel[persona.role].toLowerCase()} in {biz.place}. {persona.blurb}
          </>
        }
      />
      <Panel className="mb-6">
        <dl className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4">
          {stats.map((s) => (
            <Stat key={s.label} {...s} />
          ))}
        </dl>
      </Panel>
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Panel title="Needs your attention" aside={items.length ? `${items.length} ${items.length === 1 ? "item" : "items"}` : undefined} pad={false}>
          {items.length ? (
            <ul>
              {items.slice(0, 10).map((i) => (
                <AttentionItem key={i.key} to={i.to} tag={i.tag}>
                  {i.text}
                </AttentionItem>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-6 text-sm text-graphite-600">Nothing waiting on you. {hint[biz.role]}</p>
          )}
        </Panel>
        <Panel title="Recent activity" aside={<Link to="/app/ledger" className="underline underline-offset-2">Ledger</Link>}>
          <EventTimeline events={recent} showSubject />
        </Panel>
      </div>
    </>
  )
}

const hint: Record<string, ReactNode> = {
  farmer: <Link to="/app/register" className="text-burgundy-800 underline">Register this season's harvest.</Link>,
  collector: 'New batches appear here when a grower dispatches to you.',
  processor: 'Batches appear here once a collector sends them.',
  wholesaler: <Link to="/app/listings" className="text-burgundy-800 underline">Review your listings.</Link>,
  retailer: <Link to="/app/listings" className="text-burgundy-800 underline">Review your listings.</Link>,
  buyer: <Link to="/market" className="text-burgundy-800 underline">Browse the marketplace.</Link>,
  admin: 'The review queue is clear.',
}
