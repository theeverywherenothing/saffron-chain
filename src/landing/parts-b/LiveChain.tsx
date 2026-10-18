import { useMemo, useRef } from 'react'
import { gsap, useGSAP } from '../../gsap'
import { useData, useDemo } from '../../store/store'
import { eventPayload, shortHash, verifyChain } from '../../domain/ledger'
import { restoreLedger, tamperBlock, eventLabels } from '../../domain/ops'
import type { EventType } from '../../domain/types'
import { KhatambandTile } from '../../art/Khatamband'
import { Button, cx } from '../../ui/primitives'

const SHOW = 8

export function LiveChain() {
  const data = useData()
  const run = useDemo((s) => s.run)
  const root = useRef<HTMLDivElement>(null)

  const checks = useMemo(() => verifyChain(data.ledger), [data.ledger])
  const firstBad = checks.find((c) => !c.valid)?.index
  const visible = data.ledger.slice(-SHOW)
  // Prefer a block in the middle of the window that records a quantity: "2390 g became 2640 g" reads instantly.
  const target = useMemo(() => {
    const len = data.ledger.length
    const mid = Math.max(0, len - Math.ceil(SHOW / 2) - 1)
    for (const i of [mid, mid - 1, mid + 1, mid - 2]) if (data.ledger[i]?.payload.includes('"grams"')) return i
    return mid
  }, [data.ledger])
  const brokenCount = checks.filter((c) => !c.valid).length

  // What exactly was changed in the tampered block, compared with the database's event.
  const diff = useMemo(() => {
    if (firstBad === undefined) return []
    const b = data.ledger[firstBad]
    const e = data.events.find((x) => x.id === b.eventId)
    if (!e) return []
    const stored = JSON.parse(b.payload) as Record<string, unknown>
    const original = JSON.parse(eventPayload(e)) as Record<string, unknown>
    return Object.keys(stored)
      .filter((k) => stored[k] !== original[k])
      .map((k) => ({ k, from: String(original[k]), to: String(stored[k]) }))
  }, [firstBad, data.ledger, data.events])

  useGSAP(
    () => {
      if (firstBad === undefined) return
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline()
        tl.from('.chain-card.is-broken', { y: -6, duration: 0.25, stagger: 0.18, ease: 'power2.out' })
        tl.fromTo('.chain-crack path[stroke="#d4323a"]', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.3, stagger: 0.18 }, 0)
        tl.fromTo('.chain-thread.is-broken path', { stroke: '#b5161e' }, { stroke: '#d4323a', duration: 0.2, stagger: 0.18 }, 0.1)
      })
    },
    { scope: root, dependencies: [firstBad], revertOnUpdate: true },
  )

  return (
    <div ref={root} className="mt-8">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="danger"
          onClick={() => run((d) => tamperBlock(d, target))}
          disabled={firstBad !== undefined || data.ledger.length < 2}
        >
          Tamper with block #{target}
        </Button>
        <Button variant="secondary" className="text-ivory-100" onClick={() => run((d) => restoreLedger(d), 'Ledger restored from the database records')} disabled={firstBad === undefined}>
          Restore the ledger
        </Button>
        <p
          className={cx('text-sm', firstBad === undefined ? 'text-leaf-500' : 'text-stigma-400')}
          role="status"
        >
          {firstBad === undefined
            ? `All ${data.ledger.length} blocks verify.`
            : `Verification fails from block #${firstBad}: ${brokenCount} of ${data.ledger.length} blocks can no longer be trusted.`}
        </p>
      </div>

      <div className="mt-6 overflow-x-auto pb-3">
        <ol className="flex min-w-max items-stretch">
          {visible.map((b, n) => {
            const c = checks[b.index]
            const broken = !c.valid
            const type = (JSON.parse(b.payload) as { type: EventType }).type
            return (
              <li key={b.index} className="flex items-stretch">
                {n > 0 && (
                  <svg viewBox="0 0 40 20" className={cx('chain-thread w-10 self-center', broken && 'is-broken')} aria-hidden>
                    <path
                      d="M0 10 C 12 2, 28 18, 40 10"
                      fill="none"
                      stroke={broken ? '#d4323a' : '#e9a23b'}
                      strokeWidth="2"
                      strokeDasharray={broken ? '4 4' : undefined}
                    />
                  </svg>
                )}
                <article
                  className={cx(
                    'chain-card relative w-[188px] rounded-lg border p-3 transition-colors',
                    broken ? 'is-broken border-stigma-500/70 bg-burgundy-950/60' : 'border-graphite-700 bg-graphite-900',
                    b.index === firstBad && 'ring-2 ring-stigma-400',
                  )}
                  aria-label={`Block ${b.index}, ${broken ? 'fails verification' : 'verifies'}`}
                >
                  <div className="flex items-center gap-2">
                    <span className={cx('relative size-10 shrink-0', broken && 'chain-crack')}>
                      <KhatambandTile className="size-10" stroke={broken ? '#8a8d96' : '#e9a23b'} broken={broken} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-sm text-ivory-50">#{b.index}</p>
                      <p className="truncate text-xs text-graphite-300">{eventLabels[type] ?? type}</p>
                    </div>
                  </div>
                  <dl className="mt-3 space-y-1 font-mono text-[10.5px] leading-4">
                    <div className="flex justify-between gap-2">
                      <dt className="text-graphite-400">prev</dt>
                      <dd className={c.linkOk ? 'text-graphite-300' : 'text-stigma-400'}>{shortHash(b.prevHash, 5)}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-graphite-400">stored</dt>
                      <dd className="text-graphite-300">{shortHash(b.hash, 5)}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-graphite-400">recomputed</dt>
                      <dd className={c.selfOk ? 'text-saffron-400' : 'text-stigma-400'}>{shortHash(c.recomputed, 5)}</dd>
                    </div>
                  </dl>
                  <p className={cx('mt-2 text-[11px] font-medium', broken ? 'text-stigma-400' : 'text-leaf-500')}>
                    {!c.selfOk ? 'Contents edited' : !c.linkOk ? 'Link broken' : broken ? 'Follows a broken block' : 'Verifies'}
                  </p>
                </article>
              </li>
            )
          })}
        </ol>
      </div>

      {firstBad !== undefined && (
        <div className="mt-4 grid gap-4 rounded-lg border border-stigma-500/40 bg-burgundy-950/50 p-5 text-sm md:grid-cols-3">
          <div>
            <p className="text-graphite-300">What was edited in block #{firstBad}</p>
            {diff.map((d) => (
              <p key={d.k} className="mt-1 font-mono text-ivory-50">
                {d.k}: <span className="text-graphite-400 line-through">{d.from}</span> <span className="text-stigma-400">{d.to}</span>
              </p>
            ))}
          </div>
          <div>
            <p className="text-graphite-300">Stored hash vs recomputed</p>
            <p className="mt-1 font-mono text-[12px] text-graphite-300">{shortHash(data.ledger[firstBad].hash, 14)}</p>
            <p className="font-mono text-[12px] text-stigma-400">{shortHash(checks[firstBad].recomputed, 14)}</p>
          </div>
          <p className="text-graphite-300">
            The edit is caught because the stored fingerprint no longer matches the contents. The next block points to the
            old fingerprint, so the break carries forward through every block after it. Restoring rebuilds the payloads
            from the database's event records.
          </p>
        </div>
      )}
    </div>
  )
}
