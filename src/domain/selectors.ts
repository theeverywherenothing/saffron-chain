import type { DemoData } from './ops'
import { getUnit } from './ops'
import type { Batch, Pack, PriceRecord, Role, TraceEvent, Unit } from './types'
import { verifyChain } from './ledger'

/** Root batch first, the requested unit last. */
export function lineage(d: DemoData, id: string): Unit[] {
  const chain: Unit[] = []
  let cur = getUnit(d, id)
  while (cur) {
    chain.unshift(cur)
    cur = cur.kind === 'package' ? getUnit(d, cur.parentId) : undefined
  }
  return chain
}

export function childrenOf(d: DemoData, id: string): Pack[] {
  return Object.values(d.packages).filter((p) => p.parentId === id)
}

export interface TreeNode {
  unit: Unit
  children: TreeNode[]
}

export function lineageTree(d: DemoData, rootId: string): TreeNode | undefined {
  const unit = getUnit(d, rootId)
  if (!unit) return undefined
  return { unit, children: childrenOf(d, rootId).map((c) => lineageTree(d, c.id)!).filter(Boolean) }
}

/** A package's history includes every event on its ancestors up to the point it was created. */
export function historyFor(d: DemoData, id: string): TraceEvent[] {
  const chain = lineage(d, id)
  const out: TraceEvent[] = []
  chain.forEach((u, n) => {
    const next = chain[n + 1]
    const cutoff = next?.kind === 'package' ? next.packagedAt : undefined
    for (const e of d.events) {
      if (e.subjectId !== u.id) continue
      if (cutoff && e.at > cutoff) continue
      out.push(e)
    }
  })
  return out.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : a.id < b.id ? -1 : 1))
}

export function eventsForBatch(d: DemoData, batchId: string) {
  return d.events.filter((e) => e.batchId === batchId)
}

/** Opening + additions − removals − documented losses = closing, from explicit movements only. */
export function reconcile(d: DemoData, unitId: string) {
  const mv = d.movements.filter((m) => m.unitId === unitId)
  const opening = mv.filter((m) => m.kind === 'registration' || m.kind === 'split-in').reduce((a, m) => a + m.grams, 0)
  const losses = -mv.filter((m) => m.kind === 'loss' || m.kind === 'sample').reduce((a, m) => a + m.grams, 0)
  const sales = -mv.filter((m) => m.kind === 'sale').reduce((a, m) => a + m.grams, 0)
  const splitOut = -mv.filter((m) => m.kind === 'split-out').reduce((a, m) => a + m.grams, 0)
  const closing = +(opening - losses - sales - splitOut).toFixed(2)
  const recorded = getUnit(d, unitId)?.grams ?? 0
  return { opening, losses, sales, splitOut, closing, recorded, balanced: Math.abs(closing - recorded) < 0.001, movements: mv }
}

export function holdings(d: DemoData, businessId: string) {
  const batches = Object.values(d.batches).filter((b) => b.custodianId === businessId)
  const packages = Object.values(d.packages).filter((p) => p.custodianId === businessId)
  return { batches, packages }
}

export function availableGrams(d: DemoData, businessId: string) {
  const { batches, packages } = holdings(d, businessId)
  return (
    batches.filter((b) => b.status !== 'rejected').reduce((a, b) => a + b.grams, 0) +
    packages.reduce((a, p) => a + p.grams, 0)
  )
}

export function pendingTransfersFor(d: DemoData, businessId: string) {
  const all = Object.values(d.transfers).filter((t) => t.status === 'pending')
  return {
    incoming: all.filter((t) => t.toId === businessId),
    outgoing: all.filter((t) => t.fromId === businessId),
  }
}

export function batchOf(d: DemoData, unitId: string): Batch | undefined {
  return d.batches[d.batches[unitId] ? unitId : d.packages[unitId]?.batchId]
}

export function latestReference(d: DemoData, grade: Batch['declaredGrade']): PriceRecord | undefined {
  return d.prices
    .filter((p) => p.kind === 'reference' && p.grade === grade)
    .sort((a, b) => (a.date < b.date ? 1 : -1))[0]
}

export function chainStatus(d: DemoData) {
  const checks = verifyChain(d.ledger)
  const firstBad = checks.find((c) => !c.valid)
  return { checks, valid: !firstBad, firstBad: firstBad?.index }
}

/** Anchor status for an event, accounting for tampering. */
export function anchorState(d: DemoData, e: TraceEvent, checks = verifyChain(d.ledger)) {
  if (e.blockIndex === undefined) return 'off-ledger' as const
  return checks[e.blockIndex]?.valid ? ('anchored' as const) : ('broken' as const)
}

export const roleLabel: Record<Role, string> = {
  admin: 'Admin / reviewer',
  farmer: 'Farmer / grower',
  collector: 'Collector / aggregator',
  processor: 'Processor / grader',
  wholesaler: 'Wholesaler',
  retailer: 'Retailer',
  buyer: 'Buyer',
}

export const inr = (n: number) =>
  `₹${n.toLocaleString('en-IN', { maximumFractionDigits: n % 1 ? 2 : 0 })}`

export const grams = (n: number) =>
  n >= 1000 ? `${(n / 1000).toLocaleString('en-IN', { maximumFractionDigits: 3 })} kg` : `${n.toLocaleString('en-IN')} g`

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
