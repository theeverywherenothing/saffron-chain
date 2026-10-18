import { useRef, useState } from 'react'
import { gsap, useGSAP, ScrollTrigger } from '../../gsap'
import { SectionHead } from '../parts-b/SectionHead'
import { cx } from '../../ui/primitives'

type NodeId = 'fe' | 'qr' | 'api' | 'db' | 'docs' | 'ledger'
type EdgeId = 'fe-api' | 'qr-api' | 'api-db' | 'api-docs' | 'api-ledger'

const W = 210
const H = 96

const nodes: Record<NodeId, { x: number; y: number; title: string; role: string; demo: string; proposed: string }> = {
  fe: { x: 20, y: 96, title: 'Frontend', role: 'Dashboards, marketplace, forms', demo: 'React SPA (this site)', proposed: 'Next.js + Tailwind' },
  qr: { x: 20, y: 372, title: 'QR verification', role: 'Public package record', demo: '/verify page', proposed: 'Public, cached pages' },
  api: { x: 395, y: 234, title: 'Backend API', role: 'Auth, validation, business rules', demo: 'Rules run in the browser', proposed: 'Node.js + Express' },
  db: { x: 770, y: 36, title: 'Database', role: 'Batches, events, stock, listings', demo: 'Browser storage', proposed: 'PostgreSQL' },
  docs: { x: 770, y: 234, title: 'Document storage', role: 'Lab reports, harvest notes, photos', demo: 'Hashes only', proposed: 'Cloudflare R2' },
  ledger: { x: 770, y: 432, title: 'Ledger', role: 'Anchors of confirmed events', demo: 'In-browser hash chain', proposed: 'Hyperledger Fabric' },
}

const mid = (n: NodeId, side: 'l' | 'r') => [nodes[n].x + (side === 'r' ? W : 0), nodes[n].y + H / 2] as const

function curve(a: readonly [number, number], b: readonly [number, number]) {
  const dx = (b[0] - a[0]) / 2
  return `M${a[0]} ${a[1]} C ${a[0] + dx} ${a[1]}, ${b[0] - dx} ${b[1]}, ${b[0]} ${b[1]}`
}

const edges: Record<EdgeId, string> = {
  'fe-api': curve(mid('fe', 'r'), mid('api', 'l')),
  'qr-api': curve(mid('qr', 'r'), mid('api', 'l')),
  'api-db': curve(mid('api', 'r'), mid('db', 'l')),
  'api-docs': curve(mid('api', 'r'), mid('docs', 'l')),
  'api-ledger': curve(mid('api', 'r'), mid('ledger', 'l')),
}

interface Step {
  edge?: EdgeId
  back?: boolean
  node: NodeId
  text: string
  skipped?: boolean
}

const flows: { key: string; label: string; steps: Step[] }[] = [
  {
    key: 'register',
    label: 'Register a batch',
    steps: [
      { edge: 'fe-api', node: 'api', text: 'The farmer submits 1,000 g with a harvest note. The API checks the account is a verified grower and the quantity is valid.' },
      { edge: 'api-docs', node: 'docs', text: 'The harvest note is stored and its SHA-256 hash recorded against the batch.' },
      { edge: 'api-db', node: 'db', text: 'The batch is saved as pending review, with a registration event and an opening stock movement.' },
      { node: 'ledger', skipped: true, text: 'Nothing goes to the ledger yet. Unreviewed submissions stay off-chain until a reviewer approves them.' },
      { edge: 'fe-api', back: true, node: 'fe', text: 'The farmer sees the batch as pending review.' },
    ],
  },
  {
    key: 'transfer',
    label: 'Confirm a transfer',
    steps: [
      { edge: 'fe-api', node: 'api', text: 'The collector confirms receiving 990 g of the 1,000 g dispatched. The API checks they are the named receiver and that 990 ≤ 1,000.' },
      { edge: 'api-db', node: 'db', text: 'Custody moves to the collector. A 10 g loss is written as its own movement, so the stock still reconciles.' },
      { edge: 'api-ledger', node: 'ledger', text: 'The confirmed event, with IDs and quantities only, is submitted to the ledger.' },
      { edge: 'api-ledger', back: true, node: 'api', text: 'The ledger confirms the block. In production, peers endorse it; this can take seconds and is retried on failure.' },
      { edge: 'api-db', node: 'db', text: 'The block reference is linked to the event as its anchor.' },
      { edge: 'fe-api', back: true, node: 'fe', text: 'Both parties now see the confirmed transfer and its anchor.' },
    ],
  },
  {
    key: 'scan',
    label: 'Scan a QR code',
    steps: [
      { edge: 'qr-api', node: 'api', text: 'A customer scans PKG-DEMO-001-A. No account is needed to read the public record.' },
      { edge: 'api-db', node: 'db', text: 'The API loads the lineage to the source batch, events and evidence level. Agreed prices and contact details are left out.' },
      { edge: 'api-ledger', node: 'ledger', text: "Each event's stored fingerprint is checked against its block." },
      { edge: 'api-ledger', back: true, node: 'api', text: 'Fingerprints match, so the events show as anchored. A mismatch would be flagged on the page.' },
      { edge: 'qr-api', back: true, node: 'qr', text: 'The verification page renders the history.' },
    ],
  },
]

export default function Architecture() {
  const root = useRef<HTMLElement>(null)
  const [flowKey, setFlowKey] = useState(flows[1].key)
  const [stepIdx, setStepIdx] = useState(-1)
  const [activeEdge, setActiveEdge] = useState<EdgeId | undefined>()
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const flow = flows.find((f) => f.key === flowKey)!
  const activeNode = flow.steps[stepIdx]?.node

  const { contextSafe } = useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top 45%',
        once: true,
        onEnter: () => play(flows[1].key),
      })
    },
    { scope: root },
  )

  const play = contextSafe((key: string) => {
    const f = flows.find((x) => x.key === key)!
    setFlowKey(key)
    tlRef.current?.kill()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setStepIdx(f.steps.length - 1)
      setActiveEdge(undefined)
      return
    }
    setStepIdx(-1)
    const tl = gsap.timeline()
    tlRef.current = tl
    tl.set('.arch-packet', { autoAlpha: 0 })
    f.steps.forEach((s, i) => {
      tl.add(() => {
        setStepIdx(i)
        setActiveEdge(s.edge)
      })
      if (s.edge) {
        const path = root.current!.querySelector<SVGPathElement>(`#arch-edge-${s.edge}`)!
        tl.set('.arch-packet', { autoAlpha: 1 })
        tl.to('.arch-packet', {
          duration: 0.9,
          ease: 'power1.inOut',
          motionPath: { path, align: path, alignOrigin: [0.5, 0.5], start: s.back ? 1 : 0, end: s.back ? 0 : 1 },
        })
        tl.to({}, { duration: 0.9 })
      } else {
        tl.set('.arch-packet', { autoAlpha: 0 })
        tl.to({}, { duration: 1.5 })
      }
    })
    tl.add(() => setActiveEdge(undefined))
    tl.set('.arch-packet', { autoAlpha: 0 })
  })

  return (
    <section ref={root} id="architecture" data-tone="dark" className="bg-graphite-900 text-ivory-100">
      <div className="mx-auto max-w-[1400px] px-5 py-28 sm:px-8">
        <SectionHead id="architecture" dark title="Every action takes the same route.">
          Validate, store, then anchor. The database is the working record; the ledger holds fingerprints of confirmed
          events. Pick a request and follow it through the system.
        </SectionHead>

        <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Replay a request">
          {flows.map((f) => (
            <button
              key={f.key}
              onClick={() => play(f.key)}
              className={cx(
                'rounded-md border px-4 py-2 text-sm transition-colors',
                flowKey === f.key ? 'border-saffron-500 bg-saffron-500 text-burgundy-950' : 'border-graphite-600 text-graphite-200 hover:border-graphite-400',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-10 xl:grid-cols-[1fr_360px]">
          <div className="overflow-x-auto">
            <svg viewBox="0 0 1000 540" className="min-w-[720px]" role="img" aria-label="Architecture diagram: frontend and QR page call the backend API, which uses the database, document storage and the ledger.">
              {(Object.keys(edges) as EdgeId[]).map((id) => (
                <path
                  key={id}
                  id={`arch-edge-${id}`}
                  d={edges[id]}
                  fill="none"
                  stroke={activeEdge === id ? '#e9a23b' : '#4a4d56'}
                  strokeWidth={activeEdge === id ? 2.5 : 1.5}
                  strokeDasharray={id === 'api-ledger' ? '6 5' : undefined}
                  style={{ transition: 'stroke .25s' }}
                />
              ))}
              {(Object.keys(nodes) as NodeId[]).map((id) => {
                const n = nodes[id]
                const on = activeNode === id
                const skipped = on && flow.steps[stepIdx]?.skipped
                return (
                  <g key={id} transform={`translate(${n.x} ${n.y})`}>
                    <rect
                      width={W}
                      height={H}
                      rx="8"
                      fill={on ? (skipped ? '#2a0810' : '#34363d') : '#26282d'}
                      stroke={on ? (skipped ? '#d4323a' : '#e9a23b') : '#4a4d56'}
                      strokeWidth={on ? 2 : 1}
                      strokeDasharray={skipped ? '5 4' : undefined}
                      style={{ transition: 'all .25s' }}
                    />
                    <text x="16" y="28" className="fill-ivory-50 font-display text-[19px]">{n.title}</text>
                    <text x="16" y="48" className="fill-graphite-300 text-[12px]">{n.role}</text>
                    <text x="16" y="70" className="fill-saffron-400 font-mono text-[10.5px]">Demo: {n.demo}</text>
                    <text x="16" y="85" className="fill-graphite-400 font-mono text-[10.5px]">Plan: {n.proposed}</text>
                  </g>
                )
              })}
              <circle className="arch-packet" r="8" fill="#b5161e" stroke="#e9a23b" strokeWidth="2" opacity="0" />
            </svg>
            <p className="mt-3 text-sm text-graphite-400">
              <span className="font-mono text-saffron-400">Demo</span> is what runs in your browser right now.{' '}
              <span className="font-mono text-graphite-300">Plan</span> is the proposed production stack. The dashed line to the
              ledger carries fingerprints only.
            </p>
          </div>

          <ol className="space-y-1" aria-live="polite">
            {flow.steps.map((s, i) => (
              <li
                key={i}
                className={cx(
                  'flex gap-3 rounded-md px-3 py-2.5 text-[14.5px] leading-snug transition-colors',
                  i === stepIdx ? 'bg-graphite-800 text-ivory-50' : i < stepIdx ? 'text-graphite-300' : 'text-graphite-600',
                )}
              >
                <span className={cx('num mt-0.5 font-mono text-xs', i === stepIdx ? 'text-saffron-400' : '')}>{i + 1}</span>
                <span className={s.skipped && i <= stepIdx ? 'text-stigma-400' : undefined}>{s.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
