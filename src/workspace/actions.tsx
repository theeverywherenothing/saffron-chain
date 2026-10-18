import { useState } from 'react'
import { useData } from '../store/store'
import * as op from '../domain/ops'
import { getUnit } from '../domain/ops'
import { grams as fmtGrams, inr, latestReference } from '../domain/selectors'
import type { EvidenceLevel, Grade, Transfer } from '../domain/types'
import { Button, Field, inputCls, cx } from '../ui/primitives'
import { businessesByRole, nextHop, useMe, useRun } from './lib/hooks'
import { BizName, RecordLink } from './components'

const grades: Grade[] = ['Mongra', 'Lachha', 'Guchhi']

/** Dispatch a whole batch or package to the next participant. Custody moves only on receipt. */
export function TransferForm({ unitId, onDone }: { unitId: string; onDone?: () => void }) {
  const data = useData()
  const { biz } = useMe()
  const run = useRun()
  const options = businessesByRole(data, nextHop[biz.role]).filter((b) => b.id !== biz.id)
  const [to, setTo] = useState(options[0]?.id ?? '')
  const u = getUnit(data, unitId)
  if (!u) return null
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        const r = run((d) => op.initiateTransfer(d, { subjectId: unitId, fromId: biz.id, toId: to }), `Dispatched ${unitId}. Waiting for the receiver to confirm.`)
        if (r.ok) onDone?.()
      }}
    >
      <Field label={`Dispatch ${fmtGrams(u.grams)} to`}>
        <select className={cx(inputCls, 'min-w-56')} value={to} onChange={(e) => setTo(e.target.value)}>
          {options.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name} ({b.role}, {b.place})
            </option>
          ))}
        </select>
      </Field>
      <Button type="submit" disabled={!to}>
        Dispatch
      </Button>
    </form>
  )
}

/** Receiver confirms the quantity that actually arrived; any shortfall becomes a documented loss. */
export function ConfirmReceipt({ t }: { t: Transfer }) {
  const { biz } = useMe()
  const run = useRun()
  const [received, setReceived] = useState(String(t.grams))
  const g = Number(received)
  const shortfall = +(t.grams - g).toFixed(2)
  const isReceiver = t.toId === biz.id
  return (
    <div className="flex flex-wrap items-end gap-2">
      {isReceiver && (
        <>
          <Field label="Weighed on arrival (g)" hint={shortfall > 0 && g > 0 ? `${shortfall} g shortfall will be recorded as a loss` : `Dispatched ${t.grams} g`}>
            <input type="number" min={0} step="0.1" className={cx(inputCls, 'w-36')} value={received} onChange={(e) => setReceived(e.target.value)} />
          </Field>
          <Button onClick={() => run((d) => op.confirmTransfer(d, { transferId: t.id, receiverId: biz.id, receivedGrams: g }), `Receipt of ${t.subjectId} confirmed`)}>
            Confirm receipt
          </Button>
        </>
      )}
      <Button variant="secondary" onClick={() => run((d) => op.cancelTransfer(d, { transferId: t.id, actorId: biz.id }), 'Transfer cancelled')}>
        Cancel transfer
      </Button>
    </div>
  )
}

export function GradeForm({ batchId }: { batchId: string }) {
  const data = useData()
  const { biz } = useMe()
  const run = useRun()
  const b = data.batches[batchId]
  const [grade, setGrade] = useState<Grade>(b?.declaredGrade ?? 'Mongra')
  const [level, setLevel] = useState<EvidenceLevel>('reviewed')
  const [method, setMethod] = useState('Visual grading against reference set')
  const [lab, setLab] = useState('')
  const [crocin, setCrocin] = useState('')
  const [safranal, setSafranal] = useState('')
  const [picro, setPicro] = useState('')
  const [moisture, setMoisture] = useState('9.5')
  const num = (s: string) => (s.trim() ? Number(s) : undefined)
  return (
    <form
      className="grid gap-3 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault()
        run(
          (d) =>
            op.recordGrading(d, {
              batchId,
              actorId: biz.id,
              grade,
              method,
              level,
              lab: lab.trim() || undefined,
              crocin: num(crocin),
              safranal: num(safranal),
              picrocrocin: num(picro),
              moisturePct: num(moisture),
            }),
          `Grading recorded for ${batchId}`,
        )
      }}
    >
      <Field label="Grade" hint={`Grower declared ${b?.declaredGrade}`}>
        <select className={inputCls} value={grade} onChange={(e) => setGrade(e.target.value as Grade)}>
          {grades.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </Field>
      <Field label="Evidence level" hint="Lab-verified needs a lab name and report">
        <select
          className={inputCls}
          value={level}
          onChange={(e) => {
            const v = e.target.value as EvidenceLevel
            setLevel(v)
            if (v === 'lab-verified') setMethod('ISO 3632 spectrophotometry')
          }}
        >
          <option value="declared">Declared (no review)</option>
          <option value="reviewed">Reviewed by grader</option>
          <option value="lab-verified">Lab verified</option>
        </select>
      </Field>
      <Field label="Method">
        <input className={inputCls} value={method} onChange={(e) => setMethod(e.target.value)} />
      </Field>
      <Field label="Lab name" hint={level === 'lab-verified' ? 'Required' : 'Optional'}>
        <input className={inputCls} value={lab} onChange={(e) => setLab(e.target.value)} placeholder="Kashmir Spice Testing Lab" />
      </Field>
      <div className="grid grid-cols-2 gap-2 sm:col-span-2 sm:grid-cols-4">
        <Field label="Crocin">
          <input type="number" className={cx(inputCls, 'w-full min-w-0')} value={crocin} onChange={(e) => setCrocin(e.target.value)} placeholder="≥190" />
        </Field>
        <Field label="Safranal">
          <input type="number" className={cx(inputCls, 'w-full min-w-0')} value={safranal} onChange={(e) => setSafranal(e.target.value)} placeholder="20–50" />
        </Field>
        <Field label="Picrocrocin">
          <input type="number" className={cx(inputCls, 'w-full min-w-0')} value={picro} onChange={(e) => setPicro(e.target.value)} placeholder="≥70" />
        </Field>
        <Field label="Moisture %">
          <input type="number" step="0.1" className={cx(inputCls, 'w-full min-w-0')} value={moisture} onChange={(e) => setMoisture(e.target.value)} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Button type="submit">Record grading</Button>
      </div>
    </form>
  )
}

/** Split with live reconciliation: package weights must add up to exactly what the record holds. */
export function SplitTool({ unitId, onDone }: { unitId: string; onDone?: () => void }) {
  const data = useData()
  const { biz } = useMe()
  const run = useRun()
  const u = getUnit(data, unitId)
  const total = u?.grams ?? 0
  const [parts, setParts] = useState<string[]>(() => [String(total / 2), String(total / 2)])
  const [packaging, setPackaging] = useState(u?.kind === 'package' ? 'Retail tins, 2 g' : 'Airtight tin')
  if (!u) return null
  const nums = parts.map(Number)
  const sum = +nums.reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0).toFixed(2)
  const remaining = +(total - sum).toFixed(2)
  const equal = (n: number) => {
    const each = Math.floor((total / n) * 100) / 100
    const arr = Array.from({ length: n }, () => each)
    arr[n - 1] = +(total - each * (n - 1)).toFixed(2)
    setParts(arr.map(String))
  }
  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        const r = run((d) => op.splitUnit(d, { unitId, actorId: biz.id, parts: nums, packagingType: packaging }), `${unitId} split into ${nums.length} packages`)
        if (r.ok) onDone?.()
      }}
    >
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-graphite-600">Quick split:</span>
        {[2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => equal(n)} className="rounded border border-graphite-300 px-2 py-0.5 hover:border-burgundy-800">
            {n} equal
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {parts.map((p, i) => (
          <div key={i} className="flex items-center gap-1">
            <span className="font-mono text-[11px] text-graphite-600">{String.fromCharCode(65 + i)}</span>
            <input
              type="number"
              min={0}
              step="0.1"
              aria-label={`Package ${i + 1} grams`}
              className={cx(inputCls, 'w-24')}
              value={p}
              onChange={(e) => setParts(parts.map((x, j) => (j === i ? e.target.value : x)))}
            />
            {parts.length > 2 && (
              <button type="button" aria-label="Remove package" className="px-1 text-graphite-400 hover:text-stigma-500" onClick={() => setParts(parts.filter((_, j) => j !== i))}>
                ×
              </button>
            )}
          </div>
        ))}
        <Button type="button" variant="ghost" size="sm" onClick={() => setParts([...parts, '0'])}>
          Add package
        </Button>
      </div>
      <div className="flex h-2 overflow-hidden rounded-full bg-graphite-200" aria-hidden>
        {nums.map((n, i) => (
          <div key={i} className={i % 2 ? 'bg-saffron-500' : 'bg-burgundy-700'} style={{ width: `${Math.max(0, (n / total) * 100)}%` }} />
        ))}
      </div>
      <p className={cx('num text-sm', remaining === 0 ? 'text-leaf-600' : 'text-stigma-500')}>
        {sum.toLocaleString('en-IN')} g of {total.toLocaleString('en-IN')} g allocated
        {remaining === 0 ? '. Reconciles.' : remaining > 0 ? `, ${remaining} g unallocated.` : `, ${-remaining} g over.`}
      </p>
      <Field label="Packaging">
        <input className={inputCls} value={packaging} onChange={(e) => setPackaging(e.target.value)} />
      </Field>
      <div>
        <Button type="submit" disabled={remaining !== 0}>
          Split into {parts.length} packages
        </Button>
      </div>
    </form>
  )
}

export function ListingForm({ packageId, onDone }: { packageId: string; onDone?: () => void }) {
  const data = useData()
  const { biz } = useMe()
  const run = useRun()
  const p = data.packages[packageId]
  const b = p ? data.batches[p.batchId] : undefined
  const ref = b ? latestReference(data, b.declaredGrade) : undefined
  const [title, setTitle] = useState(b ? `${b.village} ${b.declaredGrade}` : '')
  const [desc, setDesc] = useState(b ? `${b.declaredGrade} from ${b.village}, ${b.district}. Full record on the QR page.` : '')
  const [price, setPrice] = useState(String(ref ? Math.round(ref.perGram * (biz.role === 'retailer' ? 1.45 : 1)) : 300))
  const [min, setMin] = useState(biz.role === 'retailer' ? '2' : '100')
  if (!p || !b) return null
  return (
    <form
      className="grid gap-3 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault()
        const r = run(
          (d) => op.createListing(d, { packageId, sellerId: biz.id, title, description: desc, askingPerGram: Number(price), minOrderGrams: Number(min) }),
          `${packageId} listed on the marketplace`,
        )
        if (r.ok) onDone?.()
      }}
    >
      <Field label="Title">
        <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} />
      </Field>
      <Field label="Available" hint="A listing can never offer more than the package holds">
        <input className={cx(inputCls, 'bg-graphite-200/40')} value={fmtGrams(p.grams)} readOnly />
      </Field>
      <Field label="Asking price (₹ per gram)" hint={ref ? `Reference for ${b.declaredGrade}: ${inr(ref.perGram)}/g (demo method)` : undefined}>
        <input type="number" min={1} className={inputCls} value={price} onChange={(e) => setPrice(e.target.value)} />
      </Field>
      <Field label="Minimum order (g)">
        <input type="number" min={1} className={inputCls} value={min} onChange={(e) => setMin(e.target.value)} />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Description">
          <textarea className={cx(inputCls, 'h-20 py-2')} value={desc} onChange={(e) => setDesc(e.target.value)} />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Button type="submit">Publish listing</Button>
      </div>
    </form>
  )
}

export function LossForm({ unitId }: { unitId: string }) {
  const { biz } = useMe()
  const run = useRun()
  const [g, setG] = useState('')
  const [kind, setKind] = useState<'loss' | 'sample'>('sample')
  const [reason, setReason] = useState('')
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        const r = run((d) => op.recordLoss(d, { unitId, actorId: biz.id, grams: Number(g), kind, reason }), `${kind === 'sample' ? 'Sample' : 'Loss'} recorded on ${unitId}`)
        if (r.ok) {
          setG('')
          setReason('')
        }
      }}
    >
      <Field label="Type">
        <select className={inputCls} value={kind} onChange={(e) => setKind(e.target.value as 'loss' | 'sample')}>
          <option value="sample">Sample drawn</option>
          <option value="loss">Loss (moisture, damage)</option>
        </select>
      </Field>
      <Field label="Grams">
        <input type="number" min={0} step="0.1" className={cx(inputCls, 'w-24')} value={g} onChange={(e) => setG(e.target.value)} />
      </Field>
      <Field label="Reason">
        <input className={cx(inputCls, 'w-64')} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Retained reference sample" />
      </Field>
      <Button type="submit" variant="secondary">
        Record
      </Button>
    </form>
  )
}

/** Short line describing a transfer. */
export function TransferLine({ t }: { t: Transfer }) {
  return (
    <span className="text-sm">
      <RecordLink id={t.subjectId} /> <span className="num">{fmtGrams(t.grams)}</span> from <BizName id={t.fromId} className="font-medium" /> to{' '}
      <BizName id={t.toId} className="font-medium" />
    </span>
  )
}
