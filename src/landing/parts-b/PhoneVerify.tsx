import { Link } from 'react-router-dom'
import type { DemoData } from '../../domain/ops'
import { bizName, eventLabels } from '../../domain/ops'
import { anchorState, batchOf, fmtDate, grams, historyFor, lineage } from '../../domain/selectors'
import { verifyChain } from '../../domain/ledger'
import { EvidenceBadge, Qr, cx } from '../../ui/primitives'

/** A phone-sized preview of the public verification page a QR code opens. */
export function PhoneVerify({ data, id }: { data: DemoData; id: string }) {
  const pkg = data.packages[id]
  const batch = batchOf(data, id)
  if (!pkg || !batch) return null
  const chain = lineage(data, id)
  const checks = verifyChain(data.ledger)
  const events = historyFor(data, id)
  const shown = events.slice(-6)

  return (
    <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-start">
      <div className="flex flex-col items-center gap-3">
        <div className="rounded-lg bg-ivory-50 p-3 shadow-[0_1px_0_#ddcdb0] ring-1 ring-ivory-300">
          <Qr id={id} size={150} />
        </div>
        <p className="font-mono text-xs text-graphite-700">{id}</p>
        <Link to={`/verify/${id}`} className="text-sm font-medium text-burgundy-800 underline underline-offset-4 hover:text-burgundy-600">
          Open the verification page
        </Link>
      </div>

      <div className="w-[300px] shrink-0 rounded-[38px] bg-graphite-950 p-2.5 shadow-xl">
        <div className="h-[560px] overflow-hidden rounded-[30px] bg-ivory-50">
          <div className="bg-burgundy-800 px-5 pb-4 pt-6 text-ivory-50">
            <p className="text-[11px] text-burgundy-200">saffronchain.demo/verify</p>
            <p className="mt-2 font-mono text-sm">{id}</p>
            <p className="mt-1 font-display text-2xl">{grams(pkg.netGrams)} {batch.declaredGrade}</p>
            <p className="text-xs text-burgundy-200">
              {batch.village}, {batch.district}. Harvested {fmtDate(batch.harvestDate)}
            </p>
          </div>
          <div className="space-y-4 px-5 py-4 text-[12.5px]">
            <div className="flex flex-wrap items-center gap-2">
              <EvidenceBadge level={batch.evidence} grade={batch.declaredGrade} />
            </div>
            <div>
              <p className="text-[11px] text-graphite-600">Lineage</p>
              <p className="mt-1 flex flex-wrap items-center gap-1 font-mono text-[11px] text-burgundy-900">
                {chain.map((u, n) => (
                  <span key={u.id} className="flex items-center gap-1">
                    {n > 0 && <span className="text-stigma-500">→</span>}
                    {u.id}
                  </span>
                ))}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-graphite-600">Now held by</p>
              <p className="font-medium text-graphite-900">{bizName(data, pkg.custodianId)}</p>
            </div>
            <ol className="relative space-y-2.5 border-l border-burgundy-200 pl-4">
              {shown.map((e) => {
                const st = anchorState(data, e, checks)
                return (
                  <li key={e.id} className="relative">
                    <span
                      className={cx(
                        'absolute -left-[21px] top-1 size-2.5 rotate-45 ring-2 ring-ivory-50',
                        st === 'anchored' ? 'bg-saffron-500' : st === 'broken' ? 'bg-stigma-500' : 'bg-graphite-300',
                      )}
                    />
                    <p className="font-medium text-graphite-900">{eventLabels[e.type]}</p>
                    <p className="text-[11px] text-graphite-600">
                      {fmtDate(e.at)}, {bizName(data, e.actorId)}
                    </p>
                    <p className={cx('text-[10.5px]', st === 'broken' ? 'text-stigma-500' : 'text-graphite-600')}>
                      {st === 'anchored' ? `Anchored in block #${e.blockIndex}` : st === 'broken' ? 'Anchor fails verification' : 'Not anchored'}
                    </p>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}
