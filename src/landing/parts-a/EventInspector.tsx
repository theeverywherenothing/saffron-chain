import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { DemoData } from '../../domain/ops'
import { bizName, eventLabels } from '../../domain/ops'
import type { BlockCheck } from '../../domain/ledger'
import { anchorState, fmtDateTime } from '../../domain/selectors'
import type { TraceEvent } from '../../domain/types'
import { Hash, cx } from '../../ui/primitives'

/** One expandable row of an event timeline, opening into the raw record and its ledger anchor. */
export function EventRow({ e, d, checks, isNew }: { e: TraceEvent; d: DemoData; checks: BlockCheck[]; isNew?: boolean }) {
  const [open, setOpen] = useState(false)
  const state = anchorState(d, e, checks)
  const block = e.blockIndex !== undefined ? d.ledger[e.blockIndex] : undefined

  return (
    <li className={cx('sim-event border-b border-graphite-200 last:border-b-0', isNew && 'sim-event-new')} data-id={e.id}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 py-3 text-left hover:bg-ivory-100/70"
      >
        <span
          aria-hidden
          className={cx(
            'mt-1.5 size-2.5 rotate-45',
            state === 'anchored' && 'bg-saffron-500',
            state === 'off-ledger' && 'border border-graphite-400 bg-transparent',
            state === 'broken' && 'bg-stigma-500',
          )}
        />
        <span className="min-w-0">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-medium text-graphite-900">{eventLabels[e.type]}</span>
            <span className="text-xs text-graphite-600">
              {bizName(d, e.actorId)}, {fmtDateTime(e.at)}
            </span>
          </span>
          <span className="mt-0.5 block truncate text-sm text-graphite-700">{e.summary}</span>
        </span>
        <span className="flex items-center gap-2 pt-0.5">
          <span
            className={cx(
              'whitespace-nowrap font-mono text-[11px]',
              state === 'anchored' && 'text-saffron-600',
              state === 'off-ledger' && 'text-graphite-400',
              state === 'broken' && 'text-stigma-500',
            )}
          >
            {state === 'anchored' ? `block #${e.blockIndex}` : state === 'broken' ? `#${e.blockIndex} invalid` : 'off-ledger'}
          </span>
          <ChevronDown className={cx('size-4 text-graphite-400 transition-transform', open && 'rotate-180')} />
        </span>
      </button>

      {open && (
        <div className="mb-3 ml-5 grid gap-4 rounded-md bg-graphite-900 p-4 text-[13px] text-ivory-200 md:grid-cols-2">
          <dl className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-3 gap-y-1">
            <Row k="Event" v={e.id} mono />
            <Row k="Type" v={e.type} mono />
            <Row k="Subject" v={e.subjectId} mono />
            <Row k="Batch" v={e.batchId} mono />
            <Row k="Actor" v={`${bizName(d, e.actorId)} (${e.actorId})`} />
            <Row k="Timestamp" v={e.at} mono />
            {e.grams !== undefined && <Row k="Quantity" v={`${e.grams.toLocaleString('en-IN')} g`} />}
            {Object.entries(e.data).map(([k, v]) => (
              <Row key={k} k={k} v={String(v)} mono={k.toLowerCase().includes('hash') || /^[A-Z]{2,}-/.test(String(v))} />
            ))}
          </dl>
          <div className="border-t border-graphite-700 pt-3 md:border-l md:border-t-0 md:pl-4 md:pt-0">
            <p className="mb-2 flex items-center gap-2 text-ivory-50">
              Ledger anchor
              <span className="rounded-full border border-dashed border-saffron-500/60 px-1.5 text-[10px] text-saffron-400">Simulated</span>
            </p>
            {block ? (
              <dl className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-3 gap-y-1">
                <Row k="Block" v={`#${block.index}`} mono />
                <dt className="text-graphite-400">Hash</dt>
                <dd className={state === 'broken' ? 'text-stigma-400' : 'text-saffron-200'}>
                  <Hash value={block.hash} n={10} />
                </dd>
                <dt className="text-graphite-400">Previous</dt>
                <dd>
                  <Hash value={block.prevHash} n={10} />
                </dd>
                <dt className="text-graphite-400">Status</dt>
                <dd className={state === 'broken' ? 'text-stigma-400' : 'text-leaf-500'}>
                  {state === 'broken' ? 'Chain broken at or before this block' : 'Hash recomputes and links correctly'}
                </dd>
              </dl>
            ) : (
              <p className="text-graphite-300">
                Not anchored. Pending and rejected submissions stay in the database only. A record reaches the ledger once it is
                confirmed.
              </p>
            )}
          </div>
        </div>
      )}
    </li>
  )
}

function Row({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <>
      <dt className="text-graphite-400">{k}</dt>
      <dd className={cx('min-w-0 break-words', mono && 'font-mono text-[12px]')}>{v}</dd>
    </>
  )
}
