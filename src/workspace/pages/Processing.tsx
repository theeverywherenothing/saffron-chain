import { useMemo, useState } from 'react'
import { useData } from '../../store/store'
import { grams, holdings } from '../../domain/selectors'
import { cx, EvidenceBadge, StatusPill } from '../../ui/primitives'
import { PageHeader, Panel, RecordLink } from '../components'
import { GradeForm, SplitTool } from '../actions'
import { useMe } from '../lib/hooks'

/** Processor workbench: pick a batch on the floor, grade it, then package it. */
export default function Processing() {
  const data = useData()
  const { biz } = useMe()
  const floor = useMemo(
    () => holdings(data, biz.id).batches.filter((b) => ['approved', 'processed'].includes(b.status) && b.grams > 0),
    [data, biz.id],
  )
  const [sel, setSel] = useState<string | null>(null)
  const current = floor.find((b) => b.id === sel) ?? floor[0]

  return (
    <>
      <PageHeader
        title="Grade and package"
        lede="Grading moves a batch from its declared grade towards reviewed or lab-verified evidence. Packaging splits it into sealed packages that each point back to the batch."
      />
      {floor.length === 0 ? (
        <Panel>
          <p className="text-sm text-graphite-600">No batches on the floor. Confirm an incoming transfer first.</p>
        </Panel>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
          <Panel title="On the floor" pad={false}>
            <ul>
              {floor.map((b) => (
                <li key={b.id}>
                  <button
                    onClick={() => setSel(b.id)}
                    className={cx(
                      'w-full border-b border-l-2 border-b-graphite-200/60 px-4 py-3 text-left text-sm',
                      current?.id === b.id ? 'border-l-saffron-500 bg-saffron-100/50' : 'border-l-transparent hover:bg-graphite-200/30',
                    )}
                  >
                    <span className="font-mono text-[12px] font-semibold">{b.id}</span>
                    <span className="mt-1 flex items-center gap-2">
                      <StatusPill status={b.status} />
                      <span className="num">{grams(b.grams)}</span>
                    </span>
                    <span className="mt-1 block text-xs text-graphite-600">
                      {b.village}, {b.district}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
          {current && (
            <div className="grid content-start gap-6">
              <div className="flex flex-wrap items-center gap-3">
                <RecordLink id={current.id} />
                <EvidenceBadge level={current.evidence} grade={current.declaredGrade} />
                <span className="text-sm text-graphite-600">{grams(current.grams)} on hand</span>
              </div>
              <Panel title={current.status === 'processed' ? 'Grading (recorded, can be revised)' : 'Step 1: record grading'}>
                <GradeForm key={current.id} batchId={current.id} />
              </Panel>
              <Panel title="Step 2: split into packages" aside={current.status !== 'processed' ? 'Grade first' : undefined}>
                {current.status === 'processed' ? (
                  <SplitTool key={`${current.id}-${current.grams}`} unitId={current.id} />
                ) : (
                  <p className="text-sm text-graphite-600">A batch is packaged only after grading, so every package inherits a recorded grade.</p>
                )}
              </Panel>
            </div>
          )}
        </div>
      )}
    </>
  )
}
