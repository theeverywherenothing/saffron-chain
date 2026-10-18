import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, SlidersHorizontal } from 'lucide-react'
import { useData } from '../store/store'
import { fmtDate, grams, inr, latestReference } from '../domain/selectors'
import type { EvidenceLevel, Grade } from '../domain/types'
import { cx, DemoTag, EvidenceBadge, IdChip, inputCls, StatusPill } from '../ui/primitives'
import { ContainerArt, containerFor } from './lib/Containers'
import { listingView, type ListingView } from './lib/listingView'

const GRADES: Grade[] = ['Mongra', 'Lachha', 'Guchhi']
const GRADE_NOTE: Record<Grade, string> = {
  Mongra: 'Stigma tips only',
  Lachha: 'Stigma with some style',
  Guchhi: 'Whole threads, bundled',
}
const EVIDENCE: { v: EvidenceLevel; label: string }[] = [
  { v: 'lab-verified', label: 'Lab verified' },
  { v: 'reviewed', label: 'Reviewed' },
  { v: 'declared', label: 'Declared only' },
]

type Sort = 'newest' | 'price-asc' | 'price-desc' | 'stock'

function toggle<T>(set: T[], v: T) {
  return set.includes(v) ? set.filter((x) => x !== v) : [...set, v]
}

export default function Market() {
  const d = useData()
  const [q, setQ] = useState('')
  const [grades, setGrades] = useState<Grade[]>([])
  const [evidence, setEvidence] = useState<EvidenceLevel[]>([])
  const [maxPrice, setMaxPrice] = useState('')
  const [minAvail, setMinAvail] = useState('')
  const [seller, setSeller] = useState('')
  const [sort, setSort] = useState<Sort>('newest')
  const [showInactive, setShowInactive] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const all = useMemo(() => Object.values(d.listings).map((l) => listingView(d, l)), [d])
  const sellers = useMemo(() => [...new Map(all.map((v) => [v.seller.id, v.seller])).values()], [all])

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const out = all.filter((v) => {
      if (!showInactive && v.listing.status !== 'active') return false
      if (grades.length && !grades.includes(v.grade)) return false
      if (evidence.length && !evidence.includes(v.evidence)) return false
      if (maxPrice && v.listing.askingPerGram > Number(maxPrice)) return false
      if (minAvail && v.available < Number(minAvail)) return false
      if (seller && v.seller.id !== seller) return false
      if (needle) {
        const hay = [v.listing.title, v.listing.description, v.seller.name, v.seller.place, v.pkg.id, v.batch.id, v.origin, v.listing.id]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(needle)) return false
      }
      return true
    })
    const by: Record<Sort, (a: ListingView, b: ListingView) => number> = {
      newest: (a, b) => (a.listing.createdAt < b.listing.createdAt ? 1 : -1),
      'price-asc': (a, b) => a.listing.askingPerGram - b.listing.askingPerGram,
      'price-desc': (a, b) => b.listing.askingPerGram - a.listing.askingPerGram,
      stock: (a, b) => b.available - a.available,
    }
    return out.sort(by[sort])
  }, [all, q, grades, evidence, maxPrice, minAvail, seller, sort, showInactive])

  const activeFilterCount = grades.length + evidence.length + (maxPrice ? 1 : 0) + (minAvail ? 1 : 0) + (seller ? 1 : 0)
  const clear = () => {
    setGrades([])
    setEvidence([])
    setMaxPrice('')
    setMinAvail('')
    setSeller('')
    setQ('')
  }

  return (
    <div>
      {/* Reference price board */}
      <section className="bg-burgundy-900 text-ivory-100">
        <div className="khatamband">
          <div className="mx-auto max-w-6xl px-4 pb-8 pt-10 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-4xl leading-tight sm:text-5xl">Marketplace</h1>
                <p className="mt-2 max-w-xl text-sm text-ivory-300">
                  Every listing sells from a specific package, so you can open its full history before you buy. Sellers set their own prices;
                  the reference price is there for comparison.
                </p>
              </div>
              <DemoTag className="border-saffron-400/60 text-saffron-400">Demo listings</DemoTag>
            </div>
            <dl className="mt-8 grid gap-px overflow-hidden rounded-md bg-saffron-500/20 sm:grid-cols-3">
              {GRADES.map((g) => {
                const ref = latestReference(d, g)
                return (
                  <div key={g} className="bg-burgundy-950/80 px-4 py-3">
                    <dt className="flex items-baseline justify-between text-sm">
                      <span className="font-display text-lg italic text-saffron-400">{g}</span>
                      <span className="text-xs text-ivory-300">{GRADE_NOTE[g]}</span>
                    </dt>
                    <dd className="mt-1 flex items-baseline gap-2">
                      <span className="num font-display text-3xl">{ref ? inr(ref.perGram) : '—'}</span>
                      <span className="text-xs text-ivory-300">per gram, reference</span>
                    </dd>
                    {ref && <dd className="mt-0.5 text-[11px] text-ivory-300/80">As of {fmtDate(ref.date)}, bulk ≥ {ref.quantityGrams} g</dd>}
                  </div>
                )
              })}
            </dl>
            <p className="mt-2 text-[11px] text-ivory-300/70">
              Reference method (demo): median agreed price for bulk orders of 100 g or more over the trailing 30 days. Not an official market price.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Search listings</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-graphite-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by product, seller, place, batch or package ID"
              className={cx(inputCls, 'w-full pl-9')}
            />
          </label>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={inputCls} aria-label="Sort listings">
            <option value="newest">Newest first</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="stock">Most stock</option>
          </select>
          <button
            onClick={() => setFiltersOpen((o) => !o)}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-graphite-300 px-3 text-sm lg:hidden"
            aria-expanded={filtersOpen}
          >
            <SlidersHorizontal className="size-4" /> Filters{activeFilterCount ? ` (${activeFilterCount})` : ''}
          </button>
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[220px_1fr]">
          <aside className={cx('space-y-6 text-sm', filtersOpen ? 'block' : 'hidden lg:block')} aria-label="Filters">
            <fieldset>
              <legend className="font-medium text-graphite-800">Declared grade</legend>
              <div className="mt-2 space-y-1.5">
                {GRADES.map((g) => (
                  <label key={g} className="flex items-center gap-2">
                    <input type="checkbox" className="accent-burgundy-800" checked={grades.includes(g)} onChange={() => setGrades(toggle(grades, g))} />
                    {g}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="font-medium text-graphite-800">Quality evidence</legend>
              <div className="mt-2 space-y-1.5">
                {EVIDENCE.map((e) => (
                  <label key={e.v} className="flex items-center gap-2">
                    <input type="checkbox" className="accent-burgundy-800" checked={evidence.includes(e.v)} onChange={() => setEvidence(toggle(evidence, e.v))} />
                    {e.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="grid gap-1">
              <span className="font-medium text-graphite-800">Max asking price (₹/g)</span>
              <input type="number" min={0} inputMode="numeric" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Any" className={inputCls} />
            </label>
            <label className="grid gap-1">
              <span className="font-medium text-graphite-800">At least this much in stock (g)</span>
              <input type="number" min={0} inputMode="numeric" value={minAvail} onChange={(e) => setMinAvail(e.target.value)} placeholder="Any" className={inputCls} />
            </label>
            <label className="grid gap-1">
              <span className="font-medium text-graphite-800">Seller</span>
              <select value={seller} onChange={(e) => setSeller(e.target.value)} className={inputCls}>
                <option value="">All sellers</option>
                {sellers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="accent-burgundy-800" checked={showInactive} onChange={(e) => setShowInactive(e.target.checked)} />
              Show sold-out and paused
            </label>
            {(activeFilterCount > 0 || q) && (
              <button onClick={clear} className="text-sm text-burgundy-700 underline underline-offset-2">
                Clear search and filters
              </button>
            )}
          </aside>

          <section aria-label="Listings">
            <p className="mb-3 text-sm text-graphite-600">
              {rows.length} listing{rows.length === 1 ? '' : 's'}
            </p>
            {rows.length === 0 ? (
              <div className="rounded-md border border-dashed border-graphite-300 px-6 py-12 text-center">
                <p className="font-medium">No listings match these filters.</p>
                <button onClick={clear} className="mt-2 text-sm text-burgundy-700 underline underline-offset-2">
                  Clear search and filters
                </button>
              </div>
            ) : (
              <ol className="divide-y divide-ivory-300 border-y border-ivory-300">
                {rows.map((v) => (
                  <ListingRow key={v.listing.id} v={v} />
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

function ListingRow({ v }: { v: ListingView }) {
  const { listing, pkg, seller, ref } = v
  const inactive = listing.status !== 'active'
  const delta = ref ? Math.round(((listing.askingPerGram - ref.perGram) / ref.perGram) * 100) : null
  const stockPct = pkg.netGrams ? Math.min(100, (v.available / pkg.netGrams) * 100) : 0
  return (
    <li className="group relative grid grid-cols-[72px_1fr] gap-x-4 gap-y-3 py-5 sm:grid-cols-[96px_1fr_auto]">
      <ContainerArt kind={containerFor(pkg.packagingType)} grade={v.grade} grams={grams(pkg.netGrams)} className="row-span-2 w-full sm:row-span-1" muted={inactive} />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-xl leading-snug text-burgundy-900">
            <Link to={`/market/${listing.id}`} className="after:absolute after:inset-0 hover:underline hover:decoration-saffron-500 hover:underline-offset-4">
              {listing.title}
            </Link>
          </h2>
          {inactive && <StatusPill status={listing.status} />}
        </div>
        <p className="mt-0.5 text-sm text-graphite-700">
          {seller.name}, {seller.place}
          {seller.verification === 'verified' ? <span className="text-leaf-600"> (verified seller)</span> : <span className="text-saffron-600"> (verification pending)</span>}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          <EvidenceBadge level={v.evidence} grade={v.grade} />
          <span className="text-graphite-600">Origin {v.origin}</span>
          <span className="relative z-10 text-graphite-600">
            Package <IdChip id={pkg.id} /> from <IdChip id={v.batch.id} />
          </span>
        </div>
        <div className="mt-3 flex items-center gap-3 text-xs text-graphite-600">
          <span className="h-1 w-28 overflow-hidden rounded-full bg-ivory-300" aria-hidden>
            <span className="block h-full bg-saffron-500" style={{ width: `${stockPct}%` }} />
          </span>
          <span className="num">
            {grams(v.available)} available, min order {grams(listing.minOrderGrams)}
          </span>
        </div>
      </div>
      <div className="col-start-2 flex items-end justify-between gap-4 sm:col-start-3 sm:flex-col sm:items-end sm:justify-start sm:text-right">
        <p>
          <span className="num font-display text-3xl text-burgundy-900">{inr(listing.askingPerGram)}</span>
          <span className="text-sm text-graphite-600"> /g</span>
          <span className="block text-[11px] text-graphite-600">asking price, INR per gram</span>
        </p>
        {ref && delta !== null && (
          <p className="text-xs text-graphite-600">
            Reference {inr(ref.perGram)}/g
            <span className={cx('ml-1 font-medium', delta > 0 ? 'text-burgundy-700' : 'text-leaf-600')}>
              ({delta > 0 ? '+' : ''}
              {delta}%)
            </span>
          </p>
        )}
      </div>
    </li>
  )
}
