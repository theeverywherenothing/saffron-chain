import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData, useDemo } from '../../store/store'
import { bizName, createEnquiry } from '../../domain/ops'
import { grams, inr, latestReference } from '../../domain/selectors'
import { SectionHead } from '../parts-b/SectionHead'
import { Container } from '../parts-b/Containers'
import { Button, DemoTag, EvidenceBadge, Field, inputCls, cx } from '../../ui/primitives'

const BUYER = 'BIZ-B01'

export default function MarketDemo() {
  const data = useData()
  const run = useDemo((s) => s.run)

  const listings = useMemo(() => {
    const active = Object.values(data.listings).filter((l) => l.status === 'active')
    const demo = active.filter((l) => l.id === 'LST-DEMO')
    const rest = active.filter((l) => l.id !== 'LST-DEMO')
    // Mix packaging types so the row shows tins, jars and pouches.
    const seen = new Set<string>()
    const varied = rest.filter((l) => {
      const t = data.packages[l.packageId].packagingType.split(' ')[0]
      if (seen.has(t)) return false
      seen.add(t)
      return true
    })
    return [...demo, ...varied, ...rest.filter((l) => !varied.includes(l))].slice(0, 4)
  }, [data.listings, data.packages])

  const [sel, setSel] = useState<string | undefined>()
  const selected = data.listings[sel ?? ''] ?? listings[0]
  const [qty, setQty] = useState(100)
  const [msg, setMsg] = useState('We cook for three hotel kitchens. Could you share the lab report and a quote for a monthly order?')
  const [sent, setSent] = useState<string | null>(null)

  const sendEnquiry = () => {
    if (!selected) return
    const r = run((d) => createEnquiry(d, { listingId: selected.id, buyerId: BUYER, grams: qty, message: msg }), 'Enquiry sent to the seller')
    if (r.ok) setSent(r.id ?? null)
  }

  return (
    <section id="market" className="bg-ivory-50 text-graphite-900">
      <div className="mx-auto max-w-[1400px] px-5 py-28 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead id="market" title="Every listing carries its history.">
            Sellers list packages they actually hold. Buyers see the declared grade, the evidence behind it, and a link to
            the full record before they ask a question or place an order.
          </SectionHead>
          <DemoTag>Sample listings</DemoTag>
        </div>

        <div className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
          {listings.map((l) => {
            const p = data.packages[l.packageId]
            const b = data.batches[p.batchId]
            const ref = latestReference(data, b.declaredGrade)
            const isSel = selected?.id === l.id
            return (
              <article key={l.id} className="group flex flex-col">
                <button
                  onClick={() => {
                    setSel(l.id)
                    setSent(null)
                    setQty(Math.max(l.minOrderGrams, Math.min(50, p.grams)))
                  }}
                  aria-pressed={isSel}
                  className={cx(
                    'relative grid h-48 place-items-center rounded-t-[80px] transition-colors',
                    isSel ? 'bg-saffron-100' : 'bg-ivory-200 group-hover:bg-ivory-300/70',
                  )}
                >
                  <Container type={p.packagingType} className="h-36 w-40" />
                  <span className="sr-only">Select {l.title} to send an enquiry</span>
                </button>
                <div className={cx('flex flex-1 flex-col border-x border-b px-5 pb-5 pt-4', isSel ? 'border-saffron-500' : 'border-ivory-300')}>
                  <p className="text-xs text-graphite-600">{bizName(data, l.sellerId)}, {data.businesses[l.sellerId].place}</p>
                  <h3 className="mt-1 font-display text-[22px] leading-tight text-burgundy-900">{l.title}</h3>
                  <div className="mt-3">
                    <EvidenceBadge level={b.evidence} grade={b.declaredGrade} />
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-y-2 text-sm">
                    <dt className="text-graphite-600">Asking</dt>
                    <dd className="num text-right font-semibold text-graphite-900">{inr(l.askingPerGram)} per gram</dd>
                    <dt className="text-graphite-600">Reference</dt>
                    <dd className="num text-right text-graphite-700">{ref ? `${inr(ref.perGram)} per gram` : '—'}</dd>
                    <dt className="text-graphite-600">Available</dt>
                    <dd className="num text-right text-graphite-700">{grams(p.grams)}</dd>
                    <dt className="text-graphite-600">Minimum</dt>
                    <dd className="num text-right text-graphite-700">{l.minOrderGrams} g</dd>
                  </dl>
                  <p className="mt-auto pt-4 text-xs text-graphite-600">
                    From{' '}
                    <Link to={`/verify/${p.id}`} className="font-mono text-burgundy-800 underline decoration-dotted underline-offset-2">
                      {p.id}
                    </Link>
                    , {b.village}, {b.district}
                  </p>
                </div>
              </article>
            )
          })}
        </div>

        {selected && (
          <div className="mt-14 grid gap-10 rounded-lg bg-ivory-100 p-6 ring-1 ring-ivory-300 lg:grid-cols-[1fr_1.3fr] lg:p-8">
            <div>
              <h3 className="font-display text-3xl text-burgundy-900">Ask before you buy.</h3>
              <p className="mt-2 text-graphite-700">
                As Rasoi Hospitality, a demo buyer, send an enquiry about <strong className="font-semibold">{selected.title}</strong>.
                The seller sees it in their workspace and can reply with a quote. Quotes stay private to the two of you.
              </p>
              {sent && (
                <p className="mt-5 rounded-md bg-leaf-100 px-4 py-3 text-sm text-leaf-600" role="status">
                  Enquiry <span className="font-mono">{sent}</span> sent to {bizName(data, selected.sellerId)}. Open the
                  workspace as the {data.businesses[selected.sellerId].role} to reply with a quote.
                </p>
              )}
            </div>
            <div className="grid gap-4">
              <Field label="Quantity (grams)" hint={`Minimum ${selected.minOrderGrams} g, ${grams(data.packages[selected.packageId].grams)} available`}>
                <input
                  type="number"
                  min={selected.minOrderGrams}
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  className={inputCls}
                />
              </Field>
              <Field label="Message to the seller">
                <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={3} className={cx(inputCls, 'h-auto py-2')} />
              </Field>
              <div className="flex flex-wrap gap-3">
                <Button onClick={sendEnquiry}>Send enquiry</Button>
                <Link
                  to="/market"
                  className="inline-flex h-10 items-center rounded-md border border-graphite-300 px-4 text-sm font-medium text-graphite-900 hover:border-graphite-600"
                >
                  Browse the marketplace
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
