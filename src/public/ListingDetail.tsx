import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import { useDemo, useData, usePersona } from '../store/store'
import { createEnquiry, priceFor } from '../domain/ops'
import { fmtDate, grams, inr, lineage, roleLabel } from '../domain/selectors'
import { Button, cx, DemoTag, EvidenceBadge, Field, Hash, IdChip, inputCls, StatusPill } from '../ui/primitives'
import { gsap } from '../gsap'
import { ContainerArt, containerFor } from './lib/Containers'
import { listingView } from './lib/listingView'
import { BuyerGate } from './lib/BuyerGate'

export default function ListingDetail() {
  const { listingId = '' } = useParams()
  const d = useData()
  const l = d.listings[listingId]

  if (!l) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl text-burgundy-900">Listing not found</h1>
        <p className="mt-2 text-graphite-700">
          <span className="font-mono">{listingId}</span> isn't in the marketplace. It may belong to data that was reset.
        </p>
        <Link to="/market" className="mt-6 inline-block text-burgundy-700 underline underline-offset-2">
          Browse the marketplace
        </Link>
      </div>
    )
  }

  const v = listingView(d, l)
  const chain = lineage(d, v.pkg.id)
  const quality = d.quality.filter((q) => q.batchId === v.batch.id).sort((a, b) => (a.at < b.at ? 1 : -1))[0]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link to="/market" className="inline-flex items-center gap-1 text-sm text-graphite-700 hover:text-burgundy-800">
        <ArrowLeft className="size-4" /> Marketplace
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <div className="w-36 shrink-0 rounded-lg bg-ivory-50 p-4 ring-1 ring-ivory-300 khatamband-ink">
              <ContainerArt kind={containerFor(v.pkg.packagingType)} grade={v.grade} grams={grams(v.pkg.netGrams)} muted={l.status !== 'active'} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill status={l.status} />
                <DemoTag />
              </div>
              <h1 className="mt-2 font-display text-4xl leading-tight text-burgundy-900">{l.title}</h1>
              <p className="mt-2 max-w-prose text-graphite-700">{l.description}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <EvidenceBadge level={v.evidence} grade={v.grade} />
                <span className="text-graphite-600">{v.pkg.packagingType}</span>
              </div>
            </div>
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-ivory-300 py-5 text-sm sm:grid-cols-4">
            <Stat label="Available now" value={grams(v.available)} />
            <Stat label="Minimum order" value={grams(l.minOrderGrams)} />
            <Stat label="Origin" value={v.origin} />
            <Stat label="Harvested" value={fmtDate(v.batch.harvestDate)} />
          </dl>

          <section className="mt-8">
            <h2 className="font-display text-2xl text-burgundy-900">Seller</h2>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
              <span className="font-medium">{v.seller.name}</span>
              <span className="text-graphite-600">
                {roleLabel[v.seller.role]}, {v.seller.place}
              </span>
              <StatusPill status={v.seller.verification} />
            </div>
          </section>

          <section className="mt-8">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-display text-2xl text-burgundy-900">Where this package came from</h2>
              <Link to={`/verify/${v.pkg.id}`} className="text-sm text-burgundy-700 underline underline-offset-2">
                Open full record
              </Link>
            </div>
            <ol className="mt-4 space-y-0">
              {chain.map((u, i) => (
                <li key={u.id} className="relative flex gap-4 pb-5 last:pb-0">
                  {i < chain.length - 1 && <span className="absolute left-[7px] top-4 h-full w-0.5 bg-stigma-500/60" aria-hidden />}
                  <span className={cx('relative mt-1 size-4 shrink-0 rotate-45 border-2', i === chain.length - 1 ? 'border-stigma-500 bg-stigma-500' : 'border-stigma-500 bg-ivory-100')} aria-hidden />
                  <div className="text-sm">
                    <p>
                      <IdChip id={u.id} />{' '}
                      <span className="text-graphite-600">{u.kind === 'batch' ? 'source batch' : 'package'}</span>
                    </p>
                    <p className="text-graphite-700">
                      {u.kind === 'batch'
                        ? `${grams(u.initialGrams)} registered by ${d.businesses[u.growerId]?.name} from ${u.village}, ${u.district}`
                        : `${grams(u.netGrams)} sealed ${fmtDate(u.packagedAt)} as ${u.packagingType.toLowerCase()}`}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {quality && (
            <section className="mt-8">
              <h2 className="font-display text-2xl text-burgundy-900">Quality record</h2>
              <div className="mt-3 rounded-md bg-ivory-50 p-4 text-sm ring-1 ring-ivory-300">
                <div className="flex flex-wrap items-center gap-2">
                  <EvidenceBadge level={quality.level} grade={quality.grade} />
                  <span className="text-graphite-700">{quality.method}</span>
                </div>
                {(quality.crocin || quality.moisturePct) && (
                  <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {quality.crocin && <Stat label="Colour (crocin)" value={String(quality.crocin)} />}
                    {quality.safranal && <Stat label="Aroma (safranal)" value={String(quality.safranal)} />}
                    {quality.picrocrocin && <Stat label="Taste (picrocrocin)" value={String(quality.picrocrocin)} />}
                    {quality.moisturePct && <Stat label="Moisture" value={`${quality.moisturePct}%`} />}
                  </dl>
                )}
                <p className="mt-3 text-xs text-graphite-600">
                  {quality.lab ? `Report from ${quality.lab}. ` : 'No lab report; graded by the processor. '}
                  Document hash <Hash value={quality.docHash} />
                </p>
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
          <PricePanel listingId={l.id} />
          {l.status === 'active' ? (
            <>
              <AddToCart listingId={l.id} />
              <Enquiry listingId={l.id} />
            </>
          ) : (
            <p className="rounded-md bg-ivory-200 p-4 text-sm text-graphite-700">This listing is {l.status} and is not taking orders or enquiries.</p>
          )}
        </aside>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-graphite-600">{label}</dt>
      <dd className="num mt-0.5 font-medium text-graphite-900">{value}</dd>
    </div>
  )
}

function PricePanel({ listingId }: { listingId: string }) {
  const d = useData()
  const persona = usePersona()
  const v = listingView(d, d.listings[listingId])
  const mine = persona?.role === 'buyer' ? priceFor(d, persona.businessId, listingId) : undefined
  return (
    <section className="overflow-hidden rounded-lg bg-burgundy-900 text-ivory-100">
      <div className="khatamband p-5">
        <h2 className="text-sm text-ivory-300">Price, INR per gram</h2>
        <p className="mt-1">
          <span className="num font-display text-5xl">{inr(v.listing.askingPerGram)}</span>
          <span className="text-ivory-300"> /g asking</span>
        </p>
        <dl className="mt-4 space-y-2 border-t border-ivory-100/15 pt-4 text-sm">
          {v.ref && (
            <div className="flex justify-between gap-4">
              <dt className="text-ivory-300">Reference, {v.grade}</dt>
              <dd className="num">{inr(v.ref.perGram)}/g</dd>
            </div>
          )}
          {mine?.quoted && (
            <div className="flex justify-between gap-4 text-saffron-400">
              <dt>Your quoted price</dt>
              <dd className="num font-semibold">{inr(mine.perGram)}/g</dd>
            </div>
          )}
          <div className="flex justify-between gap-4 text-ivory-300/80">
            <dt>Agreed transaction prices</dt>
            <dd>Private to buyer and seller</dd>
          </div>
        </dl>
        {v.ref && <p className="mt-3 text-[11px] leading-snug text-ivory-300/70">{v.ref.source}. Demo figure, not an official market price.</p>}
      </div>
    </section>
  )
}

function AddToCart({ listingId }: { listingId: string }) {
  const d = useData()
  const addToCart = useDemo((s) => s.addToCart)
  const inCart = useDemo((s) => s.cart.find((c) => c.listingId === listingId)?.grams ?? 0)
  const navigate = useNavigate()
  const l = d.listings[listingId]
  const available = d.packages[l.packageId].grams
  const [g, setG] = useState(String(Math.max(l.minOrderGrams, Math.min(available, l.minOrderGrams * 2))))
  const [added, setAdded] = useState(false)
  const btnRef = useRef<HTMLDivElement>(null)

  const n = Number(g)
  const error =
    !g || !(n > 0)
      ? 'Enter a quantity in grams.'
      : n < l.minOrderGrams
        ? `Minimum order is ${grams(l.minOrderGrams)}.`
        : n + inCart > available
          ? `Only ${grams(available)} in stock${inCart ? ` and ${grams(inCart)} is already in your cart` : ''}.`
          : null

  return (
    <section className="rounded-lg bg-ivory-50 p-5 ring-1 ring-ivory-300">
      <h2 className="font-display text-xl text-burgundy-900">Buy</h2>
      <form
        className="mt-3 space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (error) return
          addToCart({ listingId, grams: n })
          setAdded(true)
          gsap.fromTo(btnRef.current, { scale: 0.96 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' })
        }}
      >
        <Field label="Quantity (grams)" hint={`Min ${grams(l.minOrderGrams)}, ${grams(available)} available`}>
          <input
            type="number"
            min={l.minOrderGrams}
            max={available}
            step="any"
            inputMode="decimal"
            value={g}
            onChange={(e) => {
              setG(e.target.value)
              setAdded(false)
            }}
            className={inputCls}
            aria-invalid={!!error}
          />
        </Field>
        {error && g && <p className="text-sm text-stigma-600">{error}</p>}
        {!error && <p className="num text-sm text-graphite-700">Subtotal at asking price: {inr(n * l.askingPerGram)}</p>}
        <div ref={btnRef}>
        <Button type="submit" className="w-full" disabled={!!error}>
          {added ? (
            <>
              <Check className="size-4" /> Added to cart
            </>
          ) : (
            'Add to cart'
          )}
        </Button>
        </div>
        {(added || inCart > 0) && (
          <button type="button" onClick={() => navigate('/checkout')} className="w-full text-sm text-burgundy-700 underline underline-offset-2">
            Go to checkout ({grams(inCart)} in cart)
          </button>
        )}
      </form>
    </section>
  )
}

function Enquiry({ listingId }: { listingId: string }) {
  const d = useData()
  const run = useDemo((s) => s.run)
  const l = d.listings[listingId]
  const [g, setG] = useState(String(l.minOrderGrams * 2))
  const [msg, setMsg] = useState('')

  return (
    <section className="rounded-lg bg-ivory-50 p-5 ring-1 ring-ivory-300">
      <h2 className="font-display text-xl text-burgundy-900">Ask the seller</h2>
      <p className="mt-1 text-sm text-graphite-700">Ask a question or request a quote for a larger or regular order. Enquiries don't reserve stock.</p>
      <div className="mt-3">
        <BuyerGate action="send enquiries">
          {(buyerId) => {
            const mine = Object.values(d.enquiries)
              .filter((e) => e.listingId === listingId && e.buyerId === buyerId)
              .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
            return (
              <div className="space-y-4">
                <form
                  className="space-y-3"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const r = run((dd) => createEnquiry(dd, { listingId, buyerId, grams: Number(g), message: msg }), 'Enquiry sent to the seller')
                    if (r.ok) setMsg('')
                  }}
                >
                  <Field label="Quantity you're interested in (grams)">
                    <input type="number" min={1} value={g} onChange={(e) => setG(e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Message">
                    <textarea
                      value={msg}
                      onChange={(e) => setMsg(e.target.value)}
                      rows={3}
                      placeholder="For example: can you quote for 500 g a month?"
                      className={cx(inputCls, 'h-auto py-2')}
                    />
                  </Field>
                  <Button type="submit" variant="secondary" className="w-full text-burgundy-800">
                    Send enquiry
                  </Button>
                </form>
                {mine.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium">Your enquiries</h3>
                    <ul className="mt-2 space-y-2">
                      {mine.map((e) => (
                        <li key={e.id} className="rounded-md border border-ivory-300 p-3 text-sm">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs">{e.id}</span>
                            <StatusPill status={e.status} />
                          </div>
                          <p className="mt-1 text-graphite-700">
                            {grams(e.grams)}: {e.message}
                          </p>
                          {e.quotePerGram && (
                            <p className="mt-2 rounded bg-saffron-100 px-2 py-1 text-burgundy-900">
                              Quote {inr(e.quotePerGram)}/g{e.reply ? `: ${e.reply}` : ''}
                              {e.status === 'quoted' && <span className="block text-xs text-graphite-700">Applied automatically at checkout.</span>}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )
          }}
        </BuyerGate>
      </div>
    </section>
  )
}
