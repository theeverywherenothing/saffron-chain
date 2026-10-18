import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData, useDemo } from '../../store/store'
import * as op from '../../domain/ops'
import { eventLabels } from '../../domain/ops'
import { fmtDateTime } from '../../domain/selectors'
import { shortHash } from '../../domain/ledger'
import { Button, cx, Pill, SimulatedTag } from '../../ui/primitives'
import { KhatambandTile } from '../../art/Khatamband'
import { PageHeader, Panel } from '../components'
import { useChain, useRun } from '../lib/hooks'

export default function LedgerPage() {
  const data = useData()
  const chain = useChain()
  const run = useRun()
  const toast = useDemo((s) => s.toast)
  const [open, setOpen] = useState<number | null>(null)
  const events = useMemo(() => new Map(data.events.map((e) => [e.id, e])), [data.events])
  const offLedger = data.events.filter((e) => e.blockIndex === undefined).length
  const blocks = [...data.ledger].reverse()

  return (
    <>
      <PageHeader
        title="Ledger"
        lede="Every confirmed event is anchored as a block. Each block's hash covers its index, time, the previous block's hash and the event payload, so changing any stored block breaks every block after it."
        actions={
          <>
            <SimulatedTag />
            <Button variant="secondary" size="sm" onClick={() => { run((d) => op.tamperBlock(d, Math.max(0, Math.floor(d.ledger.length / 3)))); toast('warn', 'A stored block was edited without re-hashing. Every later block now fails verification.') }}>
              Tamper with a block
            </Button>
            <Button variant="secondary" size="sm" onClick={() => run((d) => op.restoreLedger(d), 'Block payloads restored from the event records')}>
              Restore
            </Button>
          </>
        }
      />

      <Panel className="mb-6">
        <div className="flex flex-wrap items-center gap-x-10 gap-y-3 text-sm">
          <p className={cx('font-semibold', chain.valid ? 'text-leaf-600' : 'text-stigma-500')}>
            {chain.valid ? `All ${data.ledger.length} blocks re-hash correctly` : `Verification fails from block #${chain.firstBad} onward`}
          </p>
          <p className="text-graphite-600">{offLedger} events kept in the database only (pending, rejected or internal).</p>
          <p className="text-graphite-600">Payloads carry IDs, quantities and document hashes. Names and prices stay off-chain.</p>
        </div>
      </Panel>

      <Panel pad={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-graphite-200 text-left text-xs text-graphite-600">
                <th className="px-4 py-2 font-medium">Block</th>
                <th className="px-4 py-2 font-medium">Event</th>
                <th className="px-4 py-2 font-medium">Subject</th>
                <th className="px-4 py-2 font-medium">Previous hash</th>
                <th className="px-4 py-2 font-medium">Hash</th>
                <th className="px-4 py-2 font-medium">Check</th>
              </tr>
            </thead>
            <tbody>
              {blocks.map((b) => {
                const c = chain.checks[b.index]
                const e = events.get(b.eventId)
                const isOpen = open === b.index
                return (
                  <FragmentRows key={b.index}>
                    <tr
                      className={cx('cursor-pointer border-b border-graphite-200/60 hover:bg-saffron-100/30', !c.valid && 'bg-burgundy-100/50')}
                      onClick={() => setOpen(isOpen ? null : b.index)}
                    >
                      <td className="px-4 py-2">
                        <span className="flex items-center gap-2 font-mono text-[12px]">
                          <KhatambandTile className="size-5" stroke={c.valid ? '#c47f1c' : '#8a8d96'} broken={!c.valid} />#{b.index}
                        </span>
                      </td>
                      <td className="px-4 py-2">
                        {e ? eventLabels[e.type] : b.eventId}
                        <span className="block text-xs text-graphite-600">{fmtDateTime(b.at)}</span>
                      </td>
                      <td className="px-4 py-2">
                        {e && (
                          <Link to={`/app/record/${e.subjectId}`} onClick={(ev) => ev.stopPropagation()} className="font-mono text-[12px] text-burgundy-800 underline decoration-dotted">
                            {e.subjectId}
                          </Link>
                        )}
                      </td>
                      <td className={cx('px-4 py-2 font-mono text-[12px]', !c.linkOk && 'text-stigma-500')}>{shortHash(b.prevHash, 8)}</td>
                      <td className={cx('px-4 py-2 font-mono text-[12px]', !c.selfOk && 'text-stigma-500')}>{shortHash(b.hash, 8)}</td>
                      <td className="px-4 py-2">
                        {c.valid ? <Pill t="green">Valid</Pill> : !c.selfOk ? <Pill t="red">Contents changed</Pill> : !c.linkOk ? <Pill t="red">Link broken</Pill> : <Pill t="red">After a broken block</Pill>}
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="border-b border-graphite-200/60 bg-graphite-900 text-graphite-200">
                        <td colSpan={6} className="px-4 py-3 font-mono text-[11.5px] leading-relaxed">
                          <p className="break-all">
                            <span className="text-graphite-400">payload </span>
                            {b.payload}
                          </p>
                          <p className="break-all">
                            <span className="text-graphite-400">stored hash </span>
                            {b.hash}
                          </p>
                          <p className={cx('break-all', c.selfOk ? 'text-leaf-500' : 'text-stigma-400')}>
                            <span className="text-graphite-400">recomputed </span>
                            {c.recomputed}
                          </p>
                          <p className="break-all">
                            <span className="text-graphite-400">previous </span>
                            {b.prevHash}
                          </p>
                        </td>
                      </tr>
                    )}
                  </FragmentRows>
                )
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  )
}

function FragmentRows({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
