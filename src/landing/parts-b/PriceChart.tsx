import { useMemo, useState } from 'react'
import type { DemoData } from '../../domain/ops'
import type { Grade, PriceRecord } from '../../domain/types'
import { fmtDate, inr } from '../../domain/selectors'
import { cx } from '../../ui/primitives'

// Validated with the dataviz palette checker against the graphite-900 surface (dark mode): all checks pass.
export const gradeColor: Record<Grade, string> = { Mongra: '#c47f1c', Lachha: '#9a73c9', Guchhi: '#4f9a5c' }
const GRADES: Grade[] = ['Mongra', 'Lachha', 'Guchhi']

const VW = 720
const VH = 320
const M = { l: 52, r: 16, t: 16, b: 34 }

type Hover = { kind: 'month'; i: number } | null

export function PriceChart({ data }: { data: DemoData }) {
  const [hover, setHover] = useState<Hover>(null)

  const { refs, months, x, y, yTicks } = useMemo(() => {
    const refs = Object.fromEntries(
      GRADES.map((g) => [g, data.prices.filter((p) => p.kind === 'reference' && p.grade === g).sort((a, b) => (a.date < b.date ? -1 : 1))]),
    ) as Record<Grade, PriceRecord[]>
    const months = refs.Mongra.map((p) => p.date)
    const t0 = new Date('2025-11-15').getTime()
    const t1 = new Date('2026-10-15').getTime()
    const x = (iso: string) => M.l + ((new Date(iso).getTime() - t0) / (t1 - t0)) * (VW - M.l - M.r)
    const y0 = 120
    const y1 = 320
    const y = (v: number) => M.t + (1 - (v - y0) / (y1 - y0)) * (VH - M.t - M.b)
    const yTicks = [150, 200, 250, 300]
    return { refs, months, x, y, yTicks }
  }, [data.prices])

  const monthLabels = months.filter((_, i) => i % 3 === 0)

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${VW} ${VH}`}
        className="w-full"
        role="img"
        aria-label="Reference price per gram by grade, December 2025 to September 2026, with seller asking prices as points"
        onMouseLeave={() => setHover(null)}
      >
        {yTicks.map((t) => (
          <g key={t}>
            <line x1={M.l} x2={VW - M.r} y1={y(t)} y2={y(t)} stroke="#34363d" strokeWidth="1" />
            <text x={M.l - 8} y={y(t) + 4} textAnchor="end" className="fill-graphite-400 text-[11px]">₹{t}</text>
          </g>
        ))}
        {monthLabels.map((m) => (
          <text key={m} x={x(m)} y={VH - 10} textAnchor="middle" className="fill-graphite-400 text-[11px]">
            {new Date(m).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })}
          </text>
        ))}
        {/* crosshair hit area */}
        <rect
          x={M.l}
          y={M.t}
          width={VW - M.l - M.r}
          height={VH - M.t - M.b}
          fill="transparent"
          onMouseMove={(e) => {
            const svg = e.currentTarget.ownerSVGElement!
            const r = svg.getBoundingClientRect()
            const px = ((e.clientX - r.left) / r.width) * VW
            let best = 0
            months.forEach((m, i) => {
              if (Math.abs(x(m) - px) < Math.abs(x(months[best]) - px)) best = i
            })
            setHover({ kind: 'month', i: best })
          }}
        />
        {hover?.kind === 'month' && (
          <line x1={x(months[hover.i])} x2={x(months[hover.i])} y1={M.t} y2={VH - M.b} stroke="#8a8d96" strokeDasharray="3 3" pointerEvents="none" />
        )}
        {GRADES.map((g) => (
          <g key={g} pointerEvents="none">
            <path
              d={refs[g].map((p, i) => `${i ? 'L' : 'M'}${x(p.date)} ${y(p.perGram)}`).join(' ')}
              fill="none"
              stroke={gradeColor[g]}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <text x={x(refs[g][refs[g].length - 1].date) + 6} y={y(refs[g][refs[g].length - 1].perGram) + 4} className="fill-graphite-200 text-[11px]">
              {g}
            </text>
            {hover?.kind === 'month' && (
              <circle cx={x(refs[g][hover.i].date)} cy={y(refs[g][hover.i].perGram)} r="4" fill={gradeColor[g]} stroke="#1c1d21" strokeWidth="2" />
            )}
          </g>
        ))}
      </svg>

      {hover && (
        <div
          className="pointer-events-none absolute z-10 w-48 rounded-md bg-graphite-950 px-3 py-2 text-xs text-graphite-200 shadow-lg ring-1 ring-graphite-700"
          style={{ left: `${((x(months[hover.i]) / VW) * 100).toFixed(1)}%`, top: 8, transform: 'translate(-50%, 12px)' }}
        >
          <p className="text-ivory-50">Reference, {fmtDate(months[hover.i])}</p>
          {GRADES.map((g) => (
            <p key={g} className="mt-0.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-3" style={{ background: gradeColor[g] }} />
                {g}
              </span>
              <span className="num text-ivory-50">{inr(refs[g][hover.i].perGram)}/g</span>
            </p>
          ))}
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-graphite-300">
        {GRADES.map((g) => (
          <span key={g} className="flex items-center gap-1.5">
            <span className="h-0.5 w-4" style={{ background: gradeColor[g] }} /> {g} reference
          </span>
        ))}
      </div>

      <details className="mt-3 text-xs text-graphite-300">
        <summary className="cursor-pointer text-graphite-400 hover:text-graphite-200">Show the reference prices as a table</summary>
        <table className="mt-2 w-full text-left">
          <thead className="text-graphite-400">
            <tr>
              <th className="py-1 font-normal">Month</th>
              {GRADES.map((g) => (
                <th key={g} className="py-1 text-right font-normal">{g}</th>
              ))}
            </tr>
          </thead>
          <tbody className="num">
            {months.map((m, i) => (
              <tr key={m} className="border-t border-graphite-800">
                <td className="py-1">{new Date(m).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</td>
                {GRADES.map((g) => (
                  <td key={g} className="py-1 text-right">{inr(refs[g][i].perGram)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}

const SW = 720
const ROW = 58
const SM = { l: 76, r: 20, t: 10, b: 30 }

/** Asking (and, for parties, quoted and agreed) prices against each grade's latest reference. */
export function PriceStrip({ data, view }: { data: DemoData; view: 'public' | 'party' }) {
  const [hover, setHover] = useState<{ p: PriceRecord; x: number; y: number } | null>(null)
  const sh = SM.t + ROW * GRADES.length + SM.b
  const v0 = 150
  const v1 = 450
  const x = (v: number) => SM.l + ((v - v0) / (v1 - v0)) * (SW - SM.l - SM.r)
  const ticks = [150, 200, 250, 300, 350, 400, 450]

  const rows = GRADES.map((g) => {
    const ref = data.prices
      .filter((p) => p.kind === 'reference' && p.grade === g)
      .sort((a, b) => (a.date < b.date ? 1 : -1))[0]
    const pts = data.prices.filter(
      (p) => p.grade === g && (p.kind === 'asking' || (view === 'party' && (p.kind === 'agreed' || p.kind === 'quoted'))),
    )
    return { g, ref, pts }
  })

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${SW} ${sh}`} className="w-full" role="img" aria-label="Asking, quoted and agreed prices per gram compared with each grade's reference price">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={SM.t} y2={sh - SM.b} stroke="#34363d" />
            <text x={x(t)} y={sh - 10} textAnchor="middle" className="fill-graphite-400 text-[11px]">₹{t}</text>
          </g>
        ))}
        {rows.map((r, i) => {
          const cy = SM.t + ROW * i + ROW / 2
          // Spread overlapping points vertically so each stays hoverable.
          const placed: { p: PriceRecord; px: number; py: number }[] = []
          for (const p of r.pts) {
            const px = x(p.perGram)
            const near = placed.filter((q) => Math.abs(q.px - px) < 9).length
            placed.push({ p, px, py: cy + (near % 2 ? 1 : -1) * Math.ceil(near / 2) * 9 })
          }
          return (
            <g key={r.g}>
              <text x={0} y={cy + 4} className="fill-graphite-200 text-[12px]">{r.g}</text>
              <line x1={SM.l} x2={SW - SM.r} y1={cy} y2={cy} stroke="#26282d" strokeWidth="1" />
              {r.ref && (
                <g>
                  <line x1={x(r.ref.perGram)} x2={x(r.ref.perGram)} y1={cy - 20} y2={cy + 20} stroke={gradeColor[r.g]} strokeWidth="3" strokeLinecap="round" />
                  <text x={x(r.ref.perGram)} y={cy - 24} textAnchor="middle" className="fill-graphite-300 text-[10.5px]">
                    ref {inr(r.ref.perGram)}
                  </text>
                </g>
              )}
              {placed.map(({ p, px, py }) => {
                const c = gradeColor[r.g]
                return (
                  <g key={p.id} onMouseEnter={() => setHover({ p, x: px, y: py })} onMouseLeave={() => setHover(null)}>
                    <circle cx={px} cy={py} r="11" fill="transparent" />
                    {p.kind === 'asking' ? (
                      <circle cx={px} cy={py} r="5" fill="#1c1d21" stroke={c} strokeWidth="2" />
                    ) : (
                      <rect
                        x={px - 5}
                        y={py - 5}
                        width="10"
                        height="10"
                        transform={`rotate(45 ${px} ${py})`}
                        fill={p.kind === 'agreed' ? c : '#1c1d21'}
                        stroke={p.kind === 'agreed' ? '#1c1d21' : c}
                        strokeWidth="2"
                      />
                    )}
                  </g>
                )
              })}
            </g>
          )
        })}
      </svg>
      {hover && (
        <div
          className="pointer-events-none absolute z-10 w-56 rounded-md bg-graphite-950 px-3 py-2 text-xs text-graphite-200 shadow-lg ring-1 ring-graphite-700"
          style={{ left: `${((hover.x / SW) * 100).toFixed(1)}%`, top: `${((hover.y / sh) * 100).toFixed(1)}%`, transform: 'translate(-50%, 14px)' }}
        >
          <p className="text-ivory-50">
            {hover.p.kind === 'asking' ? 'Asking' : hover.p.kind === 'agreed' ? 'Agreed' : 'Quoted'} {inr(hover.p.perGram)}/g
          </p>
          <p className="mt-0.5">{hover.p.grade}, {hover.p.quantityGrams.toLocaleString('en-IN')} g, {fmtDate(hover.p.date)}</p>
          <p className="mt-0.5">{hover.p.source}</p>
        </div>
      )}
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-graphite-300">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-[3px] rounded bg-graphite-300" /> Latest reference
        </span>
        <span className="flex items-center gap-1.5">
          <svg viewBox="0 0 12 12" className="size-3"><circle cx="6" cy="6" r="4" fill="none" stroke="#b4b6bd" strokeWidth="2" /></svg>
          Asking, public
        </span>
        <span className={cx('flex items-center gap-1.5', view === 'public' && 'opacity-40')}>
          <svg viewBox="0 0 12 12" className="size-3"><rect x="2.5" y="2.5" width="7" height="7" transform="rotate(45 6 6)" fill="#b4b6bd" /></svg>
          Agreed{view === 'public' ? ', hidden from the public' : ''}
        </span>
        <span className={cx('flex items-center gap-1.5', view === 'public' && 'opacity-40')}>
          <svg viewBox="0 0 12 12" className="size-3"><rect x="2.5" y="2.5" width="7" height="7" transform="rotate(45 6 6)" fill="none" stroke="#b4b6bd" strokeWidth="1.6" /></svg>
          Quoted{view === 'public' ? ', hidden from the public' : ''}
        </span>
      </div>
    </div>
  )
}
