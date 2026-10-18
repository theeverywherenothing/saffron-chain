import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as op from '../../domain/ops'
import type { DocRef, Grade } from '../../domain/types'
import { Button, cx, Field, inputCls } from '../../ui/primitives'
import { PageHeader, Panel } from '../components'
import { useMe, useRun } from '../lib/hooks'

const docOptions: { name: string; kind: DocRef['kind']; note: string }[] = [
  { name: 'Harvest note', kind: 'harvest-note', note: 'Plot, picking dates, weight on the day' },
  { name: 'Field photo', kind: 'photo', note: 'Flowers or drying trays' },
  { name: 'Lab report', kind: 'lab-report', note: 'If you already have one' },
]

export default function RegisterBatch() {
  const { biz } = useMe()
  const run = useRun()
  const navigate = useNavigate()
  const today = new Date().toISOString().slice(0, 10)
  const [village, setVillage] = useState(biz.place.split(',')[0])
  const [district, setDistrict] = useState(biz.district)
  const [harvestDate, setHarvestDate] = useState(today)
  const [grams, setGrams] = useState('750')
  const [grade, setGrade] = useState<Grade>('Mongra')
  const [notes, setNotes] = useState('')
  const [docs, setDocs] = useState<string[]>(['Harvest note', 'Field photo'])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const r = run(
      (d) =>
        op.registerBatch(d, {
          growerId: biz.id,
          village,
          district,
          harvestDate,
          grams: Number(grams),
          grade,
          notes: notes || undefined,
          documents: docOptions.filter((o) => docs.includes(o.name)).map(({ name, kind }) => ({ name, kind })),
        }),
      'Batch submitted for review',
    )
    if (r.ok && r.id) navigate(`/app/record/${r.id}`)
  }

  return (
    <>
      <PageHeader
        title="Register a batch"
        lede="One batch is one harvest from one place. It is saved as pending until a reviewer checks it; only then is it anchored to the ledger and allowed to move."
      />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <Field label="Village">
              <input className={inputCls} value={village} onChange={(e) => setVillage(e.target.value)} required />
            </Field>
            <Field label="District">
              <select className={inputCls} value={district} onChange={(e) => setDistrict(e.target.value)}>
                {['Pulwama', 'Budgam', 'Srinagar', 'Kishtwar'].map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </Field>
            <Field label="Harvest date">
              <input type="date" className={inputCls} value={harvestDate} max={today} onChange={(e) => setHarvestDate(e.target.value)} required />
            </Field>
            <Field label="Dried weight (g)" hint="Weighed after drying">
              <input type="number" min={1} className={inputCls} value={grams} onChange={(e) => setGrams(e.target.value)} required />
            </Field>
            <Field label="Declared grade" hint="Shown as unverified until a grader or lab reviews it">
              <select className={inputCls} value={grade} onChange={(e) => setGrade(e.target.value as Grade)}>
                <option value="Mongra">Mongra (stigma tips only)</option>
                <option value="Lachha">Lachha (stigma with style)</option>
                <option value="Guchhi">Guchhi (whole bunch)</option>
              </select>
            </Field>
            <Field label="Notes">
              <input className={inputCls} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional" />
            </Field>
            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-sm font-medium text-graphite-800">Supporting documents</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {docOptions.map((o) => {
                  const on = docs.includes(o.name)
                  return (
                    <label
                      key={o.name}
                      className={cx('flex cursor-pointer gap-2 rounded-md border p-3 text-sm', on ? 'border-saffron-500 bg-saffron-100/50' : 'border-graphite-300')}
                    >
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => setDocs(on ? docs.filter((d) => d !== o.name) : [...docs, o.name])}
                        className="mt-0.5 accent-burgundy-800"
                      />
                      <span>
                        <span className="block font-medium">{o.name}</span>
                        <span className="text-xs text-graphite-600">{o.note}</span>
                      </span>
                    </label>
                  )
                })}
              </div>
              <p className="mt-2 text-xs text-graphite-600">Files are simulated; only a hash of each is recorded.</p>
            </fieldset>
            <div className="sm:col-span-2">
              <Button type="submit" size="lg">
                Submit for review
              </Button>
            </div>
          </form>
        </Panel>
        <Panel title="What happens next">
          <ol className="grid gap-3 text-sm text-graphite-700">
            {[
              ['Saved as pending', 'Stored in the database with a new batch ID. Nothing goes on the ledger yet.'],
              ['Reviewed', 'The review desk checks your documents and approves or rejects with a reason.'],
              ['Anchored', 'On approval, registration and approval become the first two blocks of this batch.'],
              ['Handed over', 'You dispatch to a collector; custody changes when they confirm the weight.'],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-3">
                <span className="font-display text-lg leading-none text-saffron-600">{i + 1}</span>
                <span>
                  <strong className="block font-semibold text-graphite-900">{t}</strong>
                  {d}
                </span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </>
  )
}
