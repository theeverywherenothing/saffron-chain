import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap, useGSAP } from '../../gsap'
import { Crocus } from '../../art/Crocus'
import { scrollToId } from '../parts-a/scroll'

// Stage coordinates (viewBox 0 0 1160 640). The crocus is nested at (0, 14) scaled ×1.175,
// so its stigma tips land at about (176,122), (235,96), (296,124).
const nodes = [
  { key: 'farmer', label: 'Farmer', x: 540, y: 330 },
  { key: 'collector', label: 'Collector', x: 680, y: 220 },
  { key: 'processor', label: 'Processor', x: 820, y: 330 },
  { key: 'wholesaler', label: 'Wholesaler', x: 960, y: 220 },
  { key: 'retailer', label: 'Retailer', x: 960, y: 452 },
  { key: 'customer', label: 'Customer', x: 1090, y: 340 },
]

const threads = [
  'M176 122 C 290 60, 450 200, 540 330',
  'M235 96 C 360 110, 470 250, 540 330',
  'M296 124 C 390 230, 460 340, 540 330',
]

// Edges in the order they are drawn; `to` is the node index revealed at the edge's end.
const edges = [
  { d: 'M540 330 C 590 300, 620 230, 680 220', to: 1 },
  { d: 'M680 220 C 740 210, 780 280, 820 330', to: 2 },
  { d: 'M820 330 C 870 300, 900 230, 960 220', to: 3 },
  { d: 'M820 330 C 870 370, 900 444, 960 452', to: 4 },
  { d: 'M960 220 C 1020 230, 1060 290, 1090 340', to: 5 },
  { d: 'M960 452 C 1020 444, 1060 390, 1090 340', to: 5 },
]

const route =
  'M540 330 C 590 300, 620 230, 680 220 C 740 210, 780 280, 820 330 C 870 370, 900 444, 960 452 C 1020 444, 1060 390, 1090 340'

export default function Hero() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power2.out' }, delay: 0.15 })
        tl.from('.hero-copy > *', { y: 18, opacity: 0, duration: 0.8, stagger: 0.09 }, 0)
          .from('.crocus-leaf', { drawSVG: 0, duration: 1, stagger: 0.07, ease: 'power1.inOut' }, 0.1)
          .from('.crocus-petal-back', { scale: 0.08, opacity: 0, svgOrigin: '200 330', duration: 0.9, stagger: 0.07 }, 0.65)
          .from(
            '.crocus-petal-front',
            { scale: 0.08, rotation: (i: number) => [-14, 14, 0][i] ?? 0, opacity: 0, svgOrigin: '200 332', duration: 1, stagger: 0.07 },
            0.8,
          )
          .from('[class="crocus-petal"]', { opacity: 0, duration: 0.4 }, 1.4)
          .from('.crocus-stamen', { opacity: 0, scale: 0.5, svgOrigin: '200 318', duration: 0.5, stagger: 0.03 }, 1.2)
          .from('.crocus-stigma', { drawSVG: 0, duration: 0.9, stagger: 0.12, ease: 'power1.inOut' }, 1.35)
          .from('.crocus-stigma-tip', { opacity: 0, scale: 0, transformOrigin: '50% 50%', duration: 0.3, stagger: 0.12 }, 2.05)
          // the threads keep growing out of the flower and become the graph
          .from('.hero-thread', { drawSVG: 0, duration: 1.2, stagger: 0.1, ease: 'power2.inOut' }, 2.3)
          .from('.hero-node-0', { scale: 0, opacity: 0, transformOrigin: '50% 50%', duration: 0.45, ease: 'back.out(2)' }, 3.3)

        let t = 3.55
        edges.forEach((e, i) => {
          tl.from(`.hero-edge-${i}`, { drawSVG: 0, duration: 0.45, ease: 'power1.inOut' }, t)
          if (!edges.slice(0, i).some((p) => p.to === e.to)) {
            tl.from(`.hero-node-${e.to}`, { scale: 0, opacity: 0, transformOrigin: '50% 50%', duration: 0.4, ease: 'back.out(2)' }, t + 0.35)
          }
          t += i === 2 ? 0.05 : 0.3 // the two branches out of the processor grow together
        })
        tl.from('.hero-label', { opacity: 0, y: 6, duration: 0.5, stagger: 0.06 }, 3.6)
        tl.set('.hero-packet', { opacity: 1 }, t + 0.3)
        tl.add(
          gsap.to('.hero-packet', {
            motionPath: { path: '#hero-route', align: '#hero-route', alignOrigin: [0.5, 0.5] },
            duration: 3.4,
            ease: 'power1.inOut',
            repeat: -1,
            repeatDelay: 2.2,
          }),
          t + 0.3,
        )
      })
      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set('.hero-packet', { opacity: 0 })
      })
    },
    { scope: root },
  )

  return (
    <section
      id="top"
      data-tone="dark"
      ref={root}
      className="khatamband relative isolate overflow-hidden bg-burgundy-950 pt-14 text-ivory-100"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: 'radial-gradient(60% 70% at 62% 55%, rgba(116,25,43,.55), transparent 70%)' }}
      />
      <div className="mx-auto grid min-h-[calc(100svh-3.5rem)] max-w-[1400px] items-center gap-6 px-5 pb-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-2">
        <div className="hero-copy relative z-10 max-w-xl pt-10 lg:pt-0">
          <div className="mb-8 flex items-stretch gap-4">
            <span aria-hidden className="w-[3px] rounded-full bg-gradient-to-b from-stigma-500 via-stigma-400 to-saffron-500" />
            <div>
              <p className="text-[13px] tracking-wide text-ivory-200/60">Presented by</p>
              <p className="mt-0.5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="font-display text-[1.9rem] font-medium italic leading-tight text-ivory-50">Yasir Rashid</span>
                <span className="rounded-sm border border-saffron-500/40 bg-saffron-500/10 px-2 py-0.5 font-mono text-[13px] tracking-[0.12em] text-saffron-400">
                  <span className="sr-only">Roll number </span>DYOD-2304
                </span>
              </p>
            </div>
          </div>
          <p className="mb-6 flex flex-wrap items-center gap-2 text-sm text-ivory-200/70">
            <span className="inline-flex items-center rounded-full border border-dashed border-saffron-500/50 px-2.5 py-0.5 text-xs text-saffron-400">
              Demo with simulated data
            </span>
            Kashmiri saffron, from Pampore to the plate
          </p>
          <h1 className="font-display text-[clamp(2.7rem,5.6vw,5.6rem)] font-medium leading-[0.98] tracking-[-0.02em] text-ivory-50">
            Every batch has a story.
            <span className="mt-2 block font-normal italic text-saffron-400">Make it traceable.</span>
          </h1>
          <p className="mt-7 max-w-[34rem] text-lg leading-relaxed text-ivory-200/85">
            SaffronChain is a shared record for Kashmiri saffron. Growers, collectors, graders and sellers each log what they handed
            on, so anyone holding a sealed tin can follow it back to the harvest it came from.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button
              onClick={() => scrollToId('problem')}
              className="h-12 rounded-md bg-saffron-500 px-6 font-semibold text-burgundy-950 transition-colors hover:bg-saffron-400"
            >
              See the problem
            </button>
            <Link
              to="/app"
              className="inline-flex h-12 items-center rounded-md border border-ivory-100/25 px-6 font-medium text-ivory-100 transition-colors hover:border-ivory-100/60"
            >
              Open the workspace
            </Link>
          </div>
        </div>

        <div className="relative -mx-5 lg:mx-0">
          <svg viewBox="0 0 1160 640" className="h-auto w-full" role="img" aria-labelledby="hero-graph-title">
            <title id="hero-graph-title">
              The three red stigmas of a saffron crocus grow into threads that link farmer, collector, processor, wholesaler, retailer
              and customer.
            </title>
            <defs>
              <linearGradient id="hero-thread-grad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#94111a" />
                <stop offset="0.7" stopColor="#d4323a" />
                <stop offset="1" stopColor="#e9a23b" />
              </linearGradient>
              <path id="hero-route" d={route} fill="none" />
            </defs>

            <svg x="0" y="14" width="470" height="611" overflow="visible">
              <Crocus />
            </svg>

            <g fill="none" stroke="url(#hero-thread-grad)" strokeLinecap="round" strokeWidth="2.6">
              {threads.map((d, i) => (
                <path key={i} className="hero-thread" d={d} />
              ))}
            </g>
            <g fill="none" stroke="#e9a23b" strokeOpacity=".75" strokeLinecap="round" strokeWidth="1.8">
              {edges.map((e, i) => (
                <path key={i} className={`hero-edge-${i}`} d={e.d} />
              ))}
            </g>

            {nodes.map((n, i) => (
              <g key={n.key}>
                <g className={`hero-node-${i}`}>
                  <rect
                    x={n.x - 13}
                    y={n.y - 13}
                    width="26"
                    height="26"
                    transform={`rotate(45 ${n.x} ${n.y})`}
                    fill="#2a0810"
                    stroke="#e9a23b"
                    strokeWidth="2"
                  />
                  <rect
                    x={n.x - 5}
                    y={n.y - 5}
                    width="10"
                    height="10"
                    transform={`rotate(45 ${n.x} ${n.y})`}
                    fill={i === 0 ? '#b5161e' : '#e9a23b'}
                  />
                </g>
                <text
                  className="hero-label"
                  x={n.x}
                  y={n.y + (n.y > 300 ? 46 : -30)}
                  textAnchor="middle"
                  fill="#f6efe2"
                  fontSize="21"
                  fontFamily="var(--font-sans)"
                >
                  {n.label}
                </text>
              </g>
            ))}

            <circle className="hero-packet" r="8" fill="#b5161e" stroke="#f8deb0" strokeWidth="2.5" opacity="0" />
          </svg>
        </div>
      </div>
    </section>
  )
}
