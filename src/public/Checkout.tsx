import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import { useDemo, useData } from '../store/store'
import { placeOrder, priceFor } from '../domain/ops'
import { grams, inr } from '../domain/selectors'
import { Button, DemoTag, Hash, IdChip, inputCls } from '../ui/primitives'
import { ContainerArt, containerFor } from './lib/Containers'
import { listingView } from './lib/listingView'
import { BuyerGate } from './lib/BuyerGate'

interface Placed {
  orders: { id: string; packageId: string; grams: number; perGram: number; title: string }[]
  blocks: { index: number; hash: string }[]
}

export default function Checkout() {
  const d = useData()
  const cart = useDemo((s) => s.cart)
  const setCartGrams = useDemo((s) => s.setCartGrams)
  const removeFromCart = useDemo((s) => s.removeFromCart)
  const [placed, setPlaced] = useState<Placed | null>(null)

  if (placed) return <Confirmation placed={placed} />

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-4xl text-burgundy-900">Checkout</h1>
        <DemoTag>Simulated checkout — no payment is taken</DemoTag>
      </div>

      {cart.length === 0 ? (
        <div className="mt-8 rounded-md border border-dashed border-graphite-300 px-6 py-14 text-center">
          <p className="font-medium">Your cart is empty.</p>
          <p className="mt-1 text-sm text-graphite-600">Pick a listing in the marketplace and add a quantity in grams.</p>
          <Link to="/market" className="mt-4 inline-block text-burgundy-700 underline underline-offset-2">
            Browse the marketplace
          </Link>
        </div>
      ) : (
        <BuyerGate action="place orders">
          {(buyerId) => {
            const lines = cart
              .filter((c) => d.listings[c.listingId])
              .map((c) => {
                const v = listingView(d, d.listings[c.listingId])
                const price = priceFor(d, buyerId, c.listingId)
                const error =
                  v.listing.status !== 'active'
                    ? `This listing is ${v.listing.status}.`
                    : v.seller.id === buyerId
                      ? 'You cannot buy your own listing.'
                      : !(c.grams > 0)
                        ? 'Enter a quantity.'
                        : c.grams < v.listing.minOrderGrams
                          ? `Minimum order is ${grams(v.listing.minOrderGrams)}.`
                          : c.grams > v.available
                            ? `Only ${grams(v.available)} left in ${v.pkg.id}.`
                            : null
                return { c, v, price, error, total: c.grams * price.perGram }
              })
            const total = lines.reduce((a, l) => a + l.total, 0)
            const invalid = lines.some((l) => l.error)

            const confirm = () => {
              const before = useDemo.getState().data.ledger.length
              const r = useDemo.getState().run((dd) => placeOrder(dd, { buyerId, lines: cart }), 'Order confirmed')
              if (!r.ok) return
              const after = useDemo.getState().data
              setPlaced({
                orders: (r.ids ?? []).map((id) => {
                  const o = after.orders[id]
                  return { id, packageId: o.packageId, grams: o.grams, perGram: o.agreedPerGram, title: after.listings[o.listingId].title }
                }),
                blocks: after.ledger.slice(before).map((b) => ({ index: b.index, hash: b.hash })),
              })
              useDemo.getState().clearCart()
            }

            return (
              <div className="mt-8 grid gap-8 md:grid-cols-[1fr_300px]">
                <ul className="divide-y divide-ivory-300 border-y border-ivory-300">
                  {lines.map(({ c, v, price, error, total: lineTotal }) => (
                    <li key={c.listingId} className="grid grid-cols-[56px_1fr] gap-4 py-5">
                      <ContainerArt kind={containerFor(v.pkg.packagingType)} grade={v.grade} grams={grams(v.pkg.netGrams)} className="w-14" />
                      <div className="min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <Link to={`/market/${v.listing.id}`} className="font-display text-lg leading-snug text-burgundy-900 hover:underline">
                              {v.listing.title}
                            </Link>
                            <p className="text-sm text-graphite-600">
                              {v.seller.name}, from package <IdChip id={v.pkg.id} />
                            </p>
                          </div>
                          <button
                            onClick={() => removeFromCart(c.listingId)}
                            className="grid size-8 shrink-0 place-items-center rounded text-graphite-600 hover:bg-burgundy-100 hover:text-stigma-600"
                            aria-label={`Remove ${v.listing.title} from cart`}
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                          <label className="flex items-center gap-2">
                            <span className="text-graphite-700">Grams</span>
                            <input
                              type="number"
                              min={v.listing.minOrderGrams}
                              max={v.available}
                              step="any"
                              value={c.grams}
                              onChange={(e) => setCartGrams(c.listingId, Number(e.target.value))}
                              className={`${inputCls} h-9 w-24`}
                              aria-invalid={!!error}
                            />
                          </label>
                          <span className="num text-graphite-700">
                            × {inr(price.perGram)}/g {price.quoted ? <span className="text-saffron-600">(your quote {price.quoted})</span> : '(asking)'}
                          </span>
                          <span className="num ml-auto font-medium">{inr(lineTotal)}</span>
                        </div>
                        {error && <p className="mt-2 text-sm text-stigma-600">{error}</p>}
                      </div>
                    </li>
                  ))}
                </ul>

                <aside className="h-fit rounded-lg bg-burgundy-900 p-5 text-ivory-100">
                  <h2 className="text-sm text-ivory-300">Order total</h2>
                  <p className="num mt-1 font-display text-4xl">{inr(total)}</p>
                  <p className="mt-1 text-xs text-ivory-300">
                    {lines.length} line{lines.length === 1 ? '' : 's'}, {grams(lines.reduce((a, l) => a + l.c.grams, 0))}
                  </p>
                  <ul className="mt-4 space-y-1.5 border-t border-ivory-100/15 pt-4 text-xs text-ivory-300">
                    <li>Stock is drawn down from each package when you confirm.</li>
                    <li>The agreed price is recorded privately for you and the seller.</li>
                    <li>Each order is anchored to the simulated ledger.</li>
                  </ul>
                  <Button variant="gold" className="mt-5 w-full" disabled={invalid} onClick={confirm}>
                    Confirm order
                  </Button>
                  <p className="mt-2 text-center text-[11px] text-ivory-300/80">Simulated: no payment is taken.</p>
                </aside>
              </div>
            )
          }}
        </BuyerGate>
      )}
    </div>
  )
}

function Confirmation({ placed }: { placed: Placed }) {
  const total = placed.orders.reduce((a, o) => a + o.grams * o.perGram, 0)
  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <DemoTag>Simulated order</DemoTag>
      <h1 className="mt-3 font-display text-4xl text-burgundy-900">Order confirmed</h1>
      <p className="mt-2 text-graphite-700">
        {placed.orders.length === 1 ? 'Your order has' : `Your ${placed.orders.length} orders have`} been recorded and the seller's stock reduced.
        Total {inr(total)}. No payment was taken.
      </p>
      <ul className="mt-6 divide-y divide-ivory-300 border-y border-ivory-300">
        {placed.orders.map((o) => (
          <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm">
            <div>
              <p className="font-mono text-xs text-graphite-600">{o.id}</p>
              <p className="font-medium">{o.title}</p>
              <p className="num text-graphite-700">
                {grams(o.grams)} at {inr(o.perGram)}/g
              </p>
            </div>
            <Link to={`/verify/${o.packageId}`} className="text-burgundy-700 underline underline-offset-2">
              Verify {o.packageId}
            </Link>
          </li>
        ))}
      </ul>
      {placed.blocks.length > 0 && (
        <div className="mt-6 rounded-md bg-graphite-900 p-4 text-sm text-ivory-200">
          <p className="text-saffron-400">Anchored to the simulated ledger</p>
          <ul className="mt-2 space-y-1">
            {placed.blocks.map((b) => (
              <li key={b.index} className="flex justify-between gap-3">
                <span>Block #{b.index}</span>
                <Hash value={b.hash} className="text-ivory-300" />
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/app/home" className="inline-flex h-10 items-center rounded-md bg-burgundy-800 px-4 text-sm font-medium text-ivory-50 hover:bg-burgundy-700">
          Track it in your dashboard
        </Link>
        <Link to="/market" className="inline-flex h-10 items-center rounded-md border border-burgundy-800/30 px-4 text-sm font-medium text-burgundy-800 hover:bg-burgundy-100">
          Keep browsing
        </Link>
      </div>
    </div>
  )
}
