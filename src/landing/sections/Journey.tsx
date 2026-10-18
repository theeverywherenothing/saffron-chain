import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../../gsap'
import { useData } from '../../store/store'
import { cx } from '../../ui/primitives'

interface Stop {
  role: string
  biz: string
  x: number
  y: number
  records: string
  confirms: string
  receives: string
  event: string
}

const layout: Omit<Stop, 'biz'>[] = [
  {
    role: 'Farmer',
    x: 70,
    y: 200,
    records: 'Origin, harvest date, dried weight, declared grade, a harvest note and photos.',
    confirms: 'The dispatch of each batch to a collector.',
    receives: 'The reviewer’s decision: approved, or rejected with a reason to fix.',
    event: 'registered → approved',
  },
  {
    role: 'Collector',
    x: 290,
    y: 96,
    records: 'Any shortfall between the weight sent and the weight received, as an explicit loss.',
    confirms: 'Receipt of the weight that actually arrived. Custody only moves on confirmation.',
    receives: 'Batches from many growers, each kept as its own record.',
    event: 'transfer-confirmed',
  },
  {
    role: 'Processor',
    x: 510,
    y: 200,
    records: 'Grade, grading method, lab results, samples drawn and wastage.',
    confirms: 'That package weights add up exactly to the batch they came from.',
    receives: 'Approved batches, ready to grade and seal.',
    event: 'graded → split',
  },
  {
    role: 'Wholesaler',
    x: 730,
    y: 96,
    records: 'Listings with an asking price, a minimum order and the package they draw from.',
    confirms: 'Receipt of sealed packages and their weight.',
    receives: 'Enquiries and quote requests from buyers.',
    event: 'listed',
  },
  {
    role: 'Retailer',
    x: 950,
    y: 200,
    records: 'Re-packing into small tins, each a child package with its own QR code.',
    confirms: 'Receipt of stock, and every sale drawn from it.',
    receives: 'Packages with their full history attached.',
    event: 'split → ordered',
  },
  {
    role: 'Customer',
    x: 1140,
    y: 96,
    records: 'Optionally, a report if what they hold does not match the record.',
    confirms: 'Nothing. Checking is free and needs no account.',
    receives: 'A QR page showing lineage, custody, grade evidence and ledger status.',
    event: 'verification',
  },
]

const PIN_QUERY = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'

const ids = ['BIZ-F01', 'BIZ-C01', 'BIZ-P01', 'BIZ-W01', 'BIZ-R01', 'BIZ-B01']

function edgePath(a: { x: number; y: number }, b: { x: number; y: number }) {
  const mx = (a.x + b.x) / 2
  return `M${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`
}

export default function Journey() {
  const root = useRef<HTMLElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const d = useData()
  const [active, setActive] = useState(0)
  const [pinned, setPinned] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(PIN_QUERY).matches,
  )

  const stops: Stop[] = layout.map((s, i) => {
    const b = d.businesses[ids[i]]
    return { ...s, biz: b ? `${b.name}, ${b.place}` : '' }
  })

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(PIN_QUERY, () => {
        setPinned(true)
        const segs = layout.length - 1
        gsap.set('.j-packet', { opacity: 1, x: layout[0].x, y: layout[0].y })
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: '.j-pin',
            pin: true,
            start: 'top top',
            end: `+=${segs * 520}`,
            scrub: 0.8,
            onUpdate: (self) => setActive(Math.min(segs, Math.floor(self.progress * segs + 0.15))),
          },
        })
        for (let i = 0; i < segs; i++) {
          tl.fromTo(`.j-edge-${i}`, { drawSVG: '0%' }, { drawSVG: '100%', duration: 1 }, i)
          tl.to(
            '.j-packet',
            { motionPath: { path: `.j-edge-${i}`, align: `.j-edge-${i}`, alignOrigin: [0.5, 0.5] }, duration: 1 },
            i,
          )
          tl.to(`.j-node-${i + 1}`, { fill: '#e9a23b', duration: 0.15 }, i + 0.9)
        }
        return () => {
          setPinned(false)
          setActive(0)
        }
      })
    },
    { scope: root },
  )

  // Layout differs between pinned and stacked modes; re-measure triggers after a switch.
  useEffect(() => {
    ScrollTrigger.refresh()
  }, [pinned])

  // Swap the participant panel when the packet reaches a new stop.
  useEffect(() => {
    if (!pinned || !panelRef.current) return
    gsap.fromTo(panelRef.current, { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: 0.35, ease: 'power2.out' })
  }, [active, pinned])

  return (
    <section id="journey" data-tone="dark" ref={root} className="khatamband relative bg-graphite-900 text-ivory-100">
      <div className="j-pin mx-auto flex min-h-[100svh] max-w-[1400px] flex-col justify-center px-5 pb-8 pt-20">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end">
          <h2 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-medium leading-[1.05] text-ivory-50">
            Six hands between the field and the kitchen.
          </h2>
          <p className="max-w-xl text-ivory-200/75">
            Each participant adds what only they can know.{' '}
            {pinned ? 'Scroll to send a batch down the chain and see what is recorded at every hop.' : 'Here is what is recorded at every hop.'}
          </p>
        </div>

        <svg viewBox="0 0 1210 300" className="mt-6 h-auto max-h-[40vh] w-full" role="img" aria-label="Supply chain graph: farmer, collector, processor, wholesaler, retailer, customer">
          <g fill="none" strokeLinecap="round">
            {stops.slice(1).map((s, i) => (
              <path key={`bg-${i}`} d={edgePath(stops[i], s)} stroke="#4a4d56" strokeWidth="1.5" strokeDasharray="3 6" />
            ))}
            {stops.slice(1).map((s, i) => (
              <path
                key={i}
                className={`j-edge-${i}`}
                d={edgePath(stops[i], s)}
                stroke="#e9a23b"
                strokeWidth="2.2"
                style={pinned ? undefined : { strokeDasharray: 'none' }}
              />
            ))}
          </g>
          {stops.map((s, i) => {
            const on = !pinned || i <= active
            const above = s.y < 150
            return (
              <g key={s.role} className="cursor-default">
                <rect
                  className={`j-node-${i}`}
                  x={s.x - 16}
                  y={s.y - 16}
                  width="32"
                  height="32"
                  transform={`rotate(45 ${s.x} ${s.y})`}
                  fill={i === 0 || !pinned ? '#e9a23b' : '#26282d'}
                  stroke="#e9a23b"
                  strokeWidth="2"
                />
                <text
                  x={s.x}
                  y={above ? s.y - 38 : s.y + 50}
                  textAnchor="middle"
                  fontSize="22"
                  fontFamily="var(--font-display)"
                  fill={on ? '#f6efe2' : '#8a8d96'}
                  style={{ transition: 'fill .3s' }}
                >
                  {s.role}
                </text>
                <text
                  x={s.x}
                  y={above ? s.y - 62 : s.y + 74}
                  textAnchor="middle"
                  fontSize="14"
                  fontFamily="var(--font-sans)"
                  fill="#8a8d96"
                  className="max-md:hidden"
                >
                  {d.businesses[ids[i]]?.name}
                </text>
              </g>
            )
          })}
          <circle className="j-packet" r="9" fill="#b5161e" stroke="#f8deb0" strokeWidth="2.5" opacity="0" />
        </svg>

        {pinned ? (
          <div ref={panelRef} className="mt-6 min-h-[11rem]">
            <StopPanel s={stops[active]} i={active} />
          </div>
        ) : (
          <ol className="mt-8 grid gap-10 md:grid-cols-2 lg:grid-cols-1">
            {stops.map((s, i) => (
              <li key={s.role}>
                <StopPanel s={s} i={i} />
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}

function StopPanel({ s, i }: { s: Stop; i: number }) {
  return (
    <div className="grid gap-5 border-t border-ivory-100/15 pt-5 lg:grid-cols-[minmax(0,3fr)_repeat(3,minmax(0,4fr))]">
      <div>
        <p className="font-display text-2xl text-saffron-400">
          <span className="num mr-2 text-ivory-200/40">{i + 1}</span>
          {s.role}
        </p>
        <p className="mt-1 text-sm text-ivory-200/60">{s.biz}</p>
        <p className="mt-3 inline-block rounded bg-graphite-800 px-2 py-1 font-mono text-[12px] text-saffron-200">{s.event}</p>
      </div>
      <Fact label="Records" text={s.records} />
      <Fact label="Confirms" text={s.confirms} />
      <Fact label="Receives" text={s.receives} />
    </div>
  )
}

function Fact({ label, text }: { label: string; text: string }) {
  return (
    <div>
      <p className={cx('text-sm font-semibold text-ivory-50')}>{label}</p>
      <p className="mt-1 text-[15px] leading-relaxed text-ivory-200/75">{text}</p>
    </div>
  )
}
