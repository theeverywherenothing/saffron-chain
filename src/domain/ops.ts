// Business rules. Every operation mutates a draft DemoData and returns a Result.
// The seed is built by running these same operations, so seeded and live data obey identical rules.

import type {
  AuditLog,
  Batch,
  Block,
  Business,
  CartLine,
  DocRef,
  Enquiry,
  EventType,
  Grade,
  EvidenceLevel,
  Listing,
  Movement,
  MovementKind,
  Order,
  Pack,
  Persona,
  PriceRecord,
  QualityRecord,
  TraceEvent,
  Transfer,
  Unit,
} from './types'
import { eventPayload, makeBlock } from './ledger'
import { sha256 } from './sha256'

export interface DemoData {
  businesses: Record<string, Business>
  personas: Persona[]
  batches: Record<string, Batch>
  packages: Record<string, Pack>
  events: TraceEvent[]
  transfers: Record<string, Transfer>
  movements: Movement[]
  quality: QualityRecord[]
  listings: Record<string, Listing>
  enquiries: Record<string, Enquiry>
  orders: Record<string, Order>
  prices: PriceRecord[]
  ledger: Block[]
  audit: AuditLog[]
  seq: Record<string, number>
}

export type Result = { ok: true; id?: string; ids?: string[] } | { ok: false; error: string }

const ok = (id?: string, ids?: string[]): Result => ({ ok: true, id, ids })
const fail = (error: string): Result => ({ ok: false, error })

export const nowIso = () => new Date().toISOString()

function nextId(d: DemoData, prefix: string, pad = 4) {
  d.seq[prefix] = (d.seq[prefix] ?? 0) + 1
  return `${prefix}-${String(d.seq[prefix]).padStart(pad, '0')}`
}

export const docHash = (seed: string) => sha256(`doc:${seed}`)

// ---------- lookups ----------

export function getUnit(d: DemoData, id: string): Unit | undefined {
  const b = d.batches[id]
  if (b) return { ...b, kind: 'batch' }
  const p = d.packages[id]
  if (p) return { ...p, kind: 'package' }
  return undefined
}

export function rootBatchId(d: DemoData, id: string) {
  return d.batches[id] ? id : d.packages[id]?.batchId ?? id
}

export const bizName = (d: DemoData, id: string) => d.businesses[id]?.name ?? id

// ---------- recording primitives ----------

function addEvent(
  d: DemoData,
  e: Omit<TraceEvent, 'id' | 'batchId'> & { anchor: boolean },
): TraceEvent {
  const { anchor, ...rest } = e
  const ev: TraceEvent = { ...rest, id: nextId(d, 'EV'), batchId: rootBatchId(d, e.subjectId) }
  d.events.push(ev)
  if (anchor) anchorEvent(d, ev)
  return ev
}

function anchorEvent(d: DemoData, ev: TraceEvent) {
  const block = makeBlock(d.ledger, ev)
  d.ledger.push(block)
  ev.blockIndex = block.index
}

function move(d: DemoData, unitId: string, holderId: string, kind: MovementKind, grams: number, at: string, ref: string) {
  d.movements.push({ id: nextId(d, 'MV'), unitId, holderId, kind, grams, at, ref })
}

function audit(d: DemoData, actorId: string, action: string, target: string, detail: string, at: string) {
  d.audit.push({ id: nextId(d, 'AU'), at, actorId, action, target, detail })
}

function setUnit(d: DemoData, id: string, patch: Partial<Batch> & Partial<Pack>) {
  if (d.batches[id]) Object.assign(d.batches[id], patch)
  else if (d.packages[id]) Object.assign(d.packages[id], patch)
}

// ---------- batch registration & review ----------

export interface RegisterInput {
  id?: string
  growerId: string
  village: string
  district: string
  harvestDate: string
  grams: number
  grade: Grade
  notes?: string
  documents?: Omit<DocRef, 'hash' | 'id'>[]
  at?: string
}

export function registerBatch(d: DemoData, i: RegisterInput): Result {
  const at = i.at ?? nowIso()
  const grower = d.businesses[i.growerId]
  if (!grower || grower.role !== 'farmer') return fail('Only a farmer or grower can register a batch.')
  if (grower.verification !== 'verified') return fail(`${grower.name} is not verified yet, so it cannot register batches.`)
  if (!(i.grams > 0)) return fail('Enter a quantity above 0 g.')
  if (i.grams > 50000) return fail('A single batch above 50 kg needs splitting into separate harvest batches.')
  const id = i.id ?? `SC-${at.slice(0, 4)}-${String((d.seq['SC'] = (d.seq['SC'] ?? 100) + 1)).padStart(3, '0')}`
  if (d.batches[id]) return fail(`Batch ${id} already exists.`)
  const documents: DocRef[] = (i.documents ?? []).map((doc, n) => ({
    ...doc,
    id: `${id}-DOC-${n + 1}`,
    hash: docHash(`${id}:${doc.name}`),
  }))
  d.batches[id] = {
    id,
    growerId: i.growerId,
    village: i.village,
    district: i.district,
    harvestDate: i.harvestDate,
    initialGrams: i.grams,
    grams: i.grams,
    declaredGrade: i.grade,
    evidence: 'declared',
    status: 'pending-review',
    custodianId: i.growerId,
    documents,
    notes: i.notes,
    createdAt: at,
  }
  move(d, id, i.growerId, 'registration', i.grams, at, id)
  addEvent(d, {
    subjectId: id,
    type: 'registered',
    actorId: i.growerId,
    at,
    grams: i.grams,
    summary: `Registered ${i.grams.toLocaleString('en-IN')} g from ${i.village}, ${i.district}`,
    data: {
      origin: `${i.village}, ${i.district}`,
      harvest: i.harvestDate,
      grade: `${i.grade} (declared)`,
      ...(documents[0] ? { docHash: documents[0].hash } : {}),
    },
    anchor: false,
  })
  return ok(id)
}

export function reviewBatch(
  d: DemoData,
  i: { batchId: string; reviewerId: string; decision: 'approve' | 'reject'; reason?: string; at?: string },
): Result {
  const at = i.at ?? nowIso()
  const b = d.batches[i.batchId]
  if (!b) return fail('Batch not found.')
  if (d.businesses[i.reviewerId]?.role !== 'admin') return fail('Only a reviewer can approve or reject submissions.')
  if (b.status !== 'pending-review') return fail(`${b.id} is not awaiting review.`)
  if (i.decision === 'approve') {
    b.status = 'approved'
    // The registration becomes a confirmed record, so it is anchored now, followed by the approval.
    const reg = d.events.find((e) => e.subjectId === b.id && e.type === 'registered')
    if (reg && reg.blockIndex === undefined) anchorEvent(d, reg)
    addEvent(d, {
      subjectId: b.id,
      type: 'approved',
      actorId: i.reviewerId,
      at,
      summary: 'Submission reviewed and approved for the network',
      data: { decision: 'approved', ...(i.reason ? { note: i.reason } : {}) },
      anchor: true,
    })
  } else {
    if (!i.reason?.trim()) return fail('Give a reason so the grower knows what to fix.')
    b.status = 'rejected'
    addEvent(d, {
      subjectId: b.id,
      type: 'rejected',
      actorId: i.reviewerId,
      at,
      summary: `Submission rejected: ${i.reason}`,
      data: { decision: 'rejected', reason: i.reason },
      anchor: false,
    })
  }
  audit(d, i.reviewerId, `batch.${i.decision}`, b.id, i.reason ?? 'Approved after document check', at)
  return ok(b.id)
}

// ---------- custody transfers ----------

export function initiateTransfer(
  d: DemoData,
  i: { subjectId: string; fromId: string; toId: string; note?: string; at?: string },
): Result {
  const at = i.at ?? nowIso()
  const u = getUnit(d, i.subjectId)
  if (!u) return fail('Record not found.')
  if (u.custodianId !== i.fromId) return fail(`${bizName(d, i.fromId)} is not the current custodian of ${u.id}.`)
  if (i.fromId === i.toId) return fail('Choose a different receiver.')
  const to = d.businesses[i.toId]
  if (!to || to.verification !== 'verified') return fail('The receiver must be a verified participant.')
  if (u.kind === 'batch' && !['approved', 'processed'].includes(u.status))
    return fail(`${u.id} must be approved before it can move (status: ${u.status}).`)
  if (u.kind === 'package' && u.status !== 'in-stock') return fail(`${u.id} is ${u.status}; only in-stock packages can move.`)
  if (u.grams <= 0) return fail(`${u.id} has no stock left.`)
  if (Object.values(d.transfers).some((t) => t.subjectId === u.id && t.status === 'pending'))
    return fail(`${u.id} already has a pending transfer.`)

  const id = nextId(d, 'TR')
  d.transfers[id] = {
    id,
    subjectId: u.id,
    fromId: i.fromId,
    toId: i.toId,
    grams: u.grams,
    status: 'pending',
    initiatedAt: at,
    note: u.status, // remembers the status to restore on receipt
  }
  setUnit(d, u.id, { status: 'in-transit' })
  addEvent(d, {
    subjectId: u.id,
    type: 'transfer-initiated',
    actorId: i.fromId,
    at,
    grams: u.grams,
    summary: `Dispatched ${u.grams.toLocaleString('en-IN')} g to ${to.name}`,
    data: { from: i.fromId, to: i.toId, transfer: id },
    anchor: false,
  })
  return ok(id)
}

export function confirmTransfer(
  d: DemoData,
  i: { transferId: string; receiverId: string; receivedGrams: number; at?: string },
): Result {
  const at = i.at ?? nowIso()
  const t = d.transfers[i.transferId]
  if (!t) return fail('Transfer not found.')
  if (t.status !== 'pending') return fail('This transfer is already settled.')
  if (t.toId !== i.receiverId) return fail('Only the named receiver can confirm receipt.')
  if (!(i.receivedGrams > 0) || i.receivedGrams > t.grams)
    return fail(`Received quantity must be between 1 g and the ${t.grams} g dispatched.`)

  const shortfall = +(t.grams - i.receivedGrams).toFixed(2)
  t.status = 'confirmed'
  t.receivedGrams = i.receivedGrams
  t.confirmedAt = at
  const restore = t.note === 'processed' ? 'processed' : t.note === 'approved' ? 'approved' : 'in-stock'
  setUnit(d, t.subjectId, { custodianId: t.toId, grams: i.receivedGrams, status: restore as never })
  move(d, t.subjectId, t.fromId, 'transfer-out', -t.grams, at, t.id)
  move(d, t.subjectId, t.toId, 'transfer-in', t.grams, at, t.id)
  addEvent(d, {
    subjectId: t.subjectId,
    type: 'transfer-confirmed',
    actorId: t.toId,
    at,
    grams: i.receivedGrams,
    summary: `${bizName(d, t.toId)} confirmed receipt of ${i.receivedGrams.toLocaleString('en-IN')} g`,
    data: { from: t.fromId, to: t.toId, received: i.receivedGrams, transfer: t.id },
    anchor: true,
  })
  if (shortfall > 0) {
    move(d, t.subjectId, t.toId, 'loss', -shortfall, at, t.id)
    addEvent(d, {
      subjectId: t.subjectId,
      type: 'loss-recorded',
      actorId: t.toId,
      at,
      grams: shortfall,
      summary: `Documented ${shortfall} g shortfall in transit (moisture / handling)`,
      data: { reason: 'Transit shortfall at receipt', transfer: t.id },
      anchor: true,
    })
  }
  return ok(t.id)
}

export function cancelTransfer(d: DemoData, i: { transferId: string; actorId: string; at?: string }): Result {
  const at = i.at ?? nowIso()
  const t = d.transfers[i.transferId]
  if (!t || t.status !== 'pending') return fail('Only pending transfers can be cancelled.')
  if (i.actorId !== t.fromId && i.actorId !== t.toId) return fail('Only the sender or receiver can cancel.')
  t.status = 'cancelled'
  const restore = t.note === 'processed' ? 'processed' : t.note === 'approved' ? 'approved' : 'in-stock'
  setUnit(d, t.subjectId, { status: restore as never })
  audit(d, i.actorId, 'transfer.cancel', t.id, `Transfer of ${t.subjectId} cancelled`, at)
  return ok(t.id)
}

// ---------- processing ----------

export function recordGrading(
  d: DemoData,
  i: {
    batchId: string
    actorId: string
    grade: Grade
    method: string
    level: EvidenceLevel
    crocin?: number
    safranal?: number
    picrocrocin?: number
    moisturePct?: number
    lab?: string
    at?: string
  },
): Result {
  const at = i.at ?? nowIso()
  const b = d.batches[i.batchId]
  if (!b) return fail('Batch not found.')
  if (b.custodianId !== i.actorId) return fail('Only the current custodian can record grading.')
  if (d.businesses[i.actorId]?.role !== 'processor') return fail('Grading is recorded by a processor or grader.')
  if (!['approved', 'processed'].includes(b.status)) return fail(`${b.id} cannot be graded while ${b.status}.`)
  if (i.level === 'lab-verified' && !i.lab) return fail('Lab-verified grading needs a lab name and report.')
  const hash = docHash(`${b.id}:grading:${at}`)
  const id = nextId(d, 'QR')
  d.quality.push({
    id,
    batchId: b.id,
    grade: i.grade,
    method: i.method,
    level: i.level,
    crocin: i.crocin,
    safranal: i.safranal,
    picrocrocin: i.picrocrocin,
    moisturePct: i.moisturePct,
    lab: i.lab,
    docHash: hash,
    recordedBy: i.actorId,
    at,
  })
  b.declaredGrade = i.grade
  b.evidence = i.level
  b.status = 'processed'
  b.documents.push({ id: `${b.id}-DOC-${b.documents.length + 1}`, name: i.lab ? `${i.lab} report` : 'Grading sheet', kind: i.lab ? 'lab-report' : 'grading-sheet', hash })
  addEvent(d, {
    subjectId: b.id,
    type: 'graded',
    actorId: i.actorId,
    at,
    summary: `Graded ${i.grade} by ${i.method.charAt(0).toLowerCase()}${i.method.slice(1)}`,
    data: {
      grade: i.grade,
      method: i.method,
      evidence: i.level,
      ...(i.crocin ? { crocin: i.crocin } : {}),
      docHash: hash,
    },
    anchor: true,
  })
  return ok(id)
}

export function recordLoss(
  d: DemoData,
  i: { unitId: string; actorId: string; grams: number; kind: 'loss' | 'sample'; reason: string; at?: string },
): Result {
  const at = i.at ?? nowIso()
  const u = getUnit(d, i.unitId)
  if (!u) return fail('Record not found.')
  if (u.custodianId !== i.actorId) return fail('Only the custodian can record a loss or sample.')
  if (!(i.grams > 0) || i.grams > u.grams) return fail(`Enter between 0 and ${u.grams} g.`)
  if (!i.reason.trim()) return fail('Describe the reason; hidden adjustments are not allowed.')
  setUnit(d, u.id, { grams: +(u.grams - i.grams).toFixed(2) })
  move(d, u.id, i.actorId, i.kind, -i.grams, at, i.reason)
  addEvent(d, {
    subjectId: u.id,
    type: 'loss-recorded',
    actorId: i.actorId,
    at,
    grams: i.grams,
    summary: `${i.kind === 'sample' ? 'Sample drawn' : 'Loss recorded'}: ${i.grams} g, ${i.reason}`,
    data: { reason: i.reason, kind: i.kind },
    anchor: true,
  })
  return ok(u.id)
}

export function splitUnit(
  d: DemoData,
  i: { unitId: string; actorId: string; parts: number[]; packagingType: string; ids?: string[]; at?: string },
): Result {
  const at = i.at ?? nowIso()
  const u = getUnit(d, i.unitId)
  if (!u) return fail('Record not found.')
  if (u.custodianId !== i.actorId) return fail('Only the custodian can split this record.')
  if (u.kind === 'batch' && u.status !== 'processed') return fail('Grade the batch before packaging it.')
  if (u.kind === 'package' && u.status !== 'in-stock') return fail(`${u.id} is ${u.status} and cannot be split.`)
  if (i.parts.length < 2) return fail('A split needs at least two packages.')
  if (i.parts.some((g) => !(g > 0))) return fail('Every package needs a weight above 0 g.')
  const total = +i.parts.reduce((a, b) => a + b, 0).toFixed(2)
  if (total !== u.grams)
    return fail(`Package weights add up to ${total} g but ${u.id} holds ${u.grams} g. Quantities must reconcile.`)

  const base = u.kind === 'batch' ? u.id.replace(/^SC-/, 'PKG-') : u.id
  const ids =
    i.ids ??
    i.parts.map((_, n) => (u.kind === 'batch' ? `${base}-${String.fromCharCode(65 + n)}` : `${base}${n + 1}`))
  if (ids.some((id) => d.packages[id])) return fail('Package IDs already exist.')

  ids.forEach((id, n) => {
    d.packages[id] = {
      id,
      parentId: u.id,
      batchId: rootBatchId(d, u.id),
      grams: i.parts[n],
      netGrams: i.parts[n],
      packagingType: i.packagingType,
      packagedAt: at,
      custodianId: i.actorId,
      status: 'in-stock',
    }
    move(d, id, i.actorId, 'split-in', i.parts[n], at, u.id)
  })
  move(d, u.id, i.actorId, 'split-out', -u.grams, at, ids.join(','))
  setUnit(d, u.id, { grams: 0, status: 'split' as never })
  addEvent(d, {
    subjectId: u.id,
    type: 'split',
    actorId: i.actorId,
    at,
    grams: total,
    summary: `Split into ${ids.length} packages: ${ids.map((id, n) => `${id} (${i.parts[n]} g)`).join(', ')}`,
    data: { parent: u.id, children: ids.join(','), packaging: i.packagingType },
    anchor: true,
  })
  return ok(undefined, ids)
}

// ---------- marketplace ----------

export function createListing(
  d: DemoData,
  i: {
    packageId: string
    sellerId: string
    title: string
    description: string
    askingPerGram: number
    minOrderGrams: number
    id?: string
    at?: string
  },
): Result {
  const at = i.at ?? nowIso()
  const p = d.packages[i.packageId]
  if (!p) return fail('Only packages can be listed. Split the batch into packages first.')
  if (p.custodianId !== i.sellerId) return fail('You can only list stock you currently hold.')
  if (p.status !== 'in-stock') return fail(`${p.id} is ${p.status}.`)
  if (!(i.askingPerGram > 0)) return fail('Set an asking price per gram.')
  if (!(i.minOrderGrams > 0) || i.minOrderGrams > p.grams)
    return fail(`Minimum order must be between 1 g and the ${p.grams} g available.`)
  const id = i.id ?? nextId(d, 'LST', 3)
  const b = d.batches[p.batchId]
  d.listings[id] = {
    id,
    packageId: p.id,
    sellerId: i.sellerId,
    title: i.title,
    description: i.description,
    askingPerGram: i.askingPerGram,
    minOrderGrams: i.minOrderGrams,
    status: 'active',
    createdAt: at,
  }
  p.status = 'listed'
  d.prices.push({
    id: nextId(d, 'PR'),
    kind: 'asking',
    grade: b.declaredGrade,
    perGram: i.askingPerGram,
    currency: 'INR',
    quantityGrams: p.grams,
    date: at,
    source: bizName(d, i.sellerId),
    visibility: 'public',
    ref: id,
  })
  addEvent(d, {
    subjectId: p.id,
    type: 'listed',
    actorId: i.sellerId,
    at,
    grams: p.grams,
    summary: `Listed on the marketplace at ₹${i.askingPerGram}/g (min ${i.minOrderGrams} g)`,
    data: { listing: id, asking: i.askingPerGram },
    anchor: true,
  })
  return ok(id)
}

export function setListingStatus(d: DemoData, i: { listingId: string; actorId: string; status: 'active' | 'paused' }): Result {
  const l = d.listings[i.listingId]
  if (!l) return fail('Listing not found.')
  if (l.sellerId !== i.actorId && d.businesses[i.actorId]?.role !== 'admin') return fail('Not your listing.')
  if (l.status === 'sold-out') return fail('Sold-out listings cannot be reopened.')
  l.status = i.status
  audit(d, i.actorId, `listing.${i.status}`, l.id, `Listing ${i.status}`, nowIso())
  return ok(l.id)
}

export function updateAskingPrice(d: DemoData, i: { listingId: string; actorId: string; perGram: number; at?: string }): Result {
  const at = i.at ?? nowIso()
  const l = d.listings[i.listingId]
  if (!l) return fail('Listing not found.')
  if (l.sellerId !== i.actorId) return fail('Not your listing.')
  if (!(i.perGram > 0)) return fail('Price must be above ₹0.')
  l.askingPerGram = i.perGram
  const p = d.packages[l.packageId]
  d.prices.push({
    id: nextId(d, 'PR'),
    kind: 'asking',
    grade: d.batches[p.batchId].declaredGrade,
    perGram: i.perGram,
    currency: 'INR',
    quantityGrams: p.grams,
    date: at,
    source: bizName(d, l.sellerId),
    visibility: 'public',
    ref: l.id,
  })
  return ok(l.id)
}

export function createEnquiry(
  d: DemoData,
  i: { listingId: string; buyerId: string; grams: number; message: string; at?: string },
): Result {
  const at = i.at ?? nowIso()
  const l = d.listings[i.listingId]
  if (!l || l.status !== 'active') return fail('This listing is not accepting enquiries.')
  if (!(i.grams > 0)) return fail('Enter the quantity you are interested in.')
  if (!i.message.trim()) return fail('Write a short message to the seller.')
  const id = nextId(d, 'ENQ', 3)
  d.enquiries[id] = { id, listingId: l.id, buyerId: i.buyerId, grams: i.grams, message: i.message, status: 'open', createdAt: at }
  return ok(id)
}

export function quoteEnquiry(
  d: DemoData,
  i: { enquiryId: string; sellerId: string; perGram: number; reply: string; at?: string },
): Result {
  const at = i.at ?? nowIso()
  const e = d.enquiries[i.enquiryId]
  if (!e) return fail('Enquiry not found.')
  const l = d.listings[e.listingId]
  if (l.sellerId !== i.sellerId) return fail('Only the seller can quote.')
  if (!(i.perGram > 0)) return fail('Quote a price above ₹0/g.')
  e.status = 'quoted'
  e.quotePerGram = i.perGram
  e.reply = i.reply
  const p = d.packages[l.packageId]
  d.prices.push({
    id: nextId(d, 'PR'),
    kind: 'quoted',
    grade: d.batches[p.batchId].declaredGrade,
    perGram: i.perGram,
    currency: 'INR',
    quantityGrams: e.grams,
    date: at,
    source: bizName(d, l.sellerId),
    visibility: 'parties',
    ref: e.id,
  })
  return ok(e.id)
}

export function closeEnquiry(d: DemoData, i: { enquiryId: string }): Result {
  const e = d.enquiries[i.enquiryId]
  if (!e) return fail('Enquiry not found.')
  e.status = 'closed'
  return ok(e.id)
}

/** Agreed price is a quote the buyer holds for this listing, if any; otherwise the asking price. */
export function priceFor(d: DemoData, buyerId: string, listingId: string) {
  const q = Object.values(d.enquiries).find(
    (e) => e.buyerId === buyerId && e.listingId === listingId && e.status === 'quoted' && e.quotePerGram,
  )
  return q ? { perGram: q.quotePerGram!, quoted: q.id } : { perGram: d.listings[listingId].askingPerGram, quoted: undefined }
}

export function placeOrder(d: DemoData, i: { buyerId: string; lines: CartLine[]; at?: string }): Result {
  const at = i.at ?? nowIso()
  if (!i.lines.length) return fail('Your cart is empty.')
  // Validate everything first so an order is all-or-nothing.
  for (const line of i.lines) {
    const l = d.listings[line.listingId]
    if (!l || l.status !== 'active') return fail(`${line.listingId} is no longer available.`)
    const p = d.packages[l.packageId]
    if (l.sellerId === i.buyerId) return fail('You cannot buy your own listing.')
    if (line.grams < l.minOrderGrams) return fail(`${l.title}: minimum order is ${l.minOrderGrams} g.`)
    if (line.grams > p.grams) return fail(`${l.title}: only ${p.grams} g left in ${p.id}.`)
  }
  const ids: string[] = []
  for (const line of i.lines) {
    const l = d.listings[line.listingId]
    const p = d.packages[l.packageId]
    const { perGram, quoted } = priceFor(d, i.buyerId, l.id)
    const id = nextId(d, 'ORD', 4)
    d.orders[id] = {
      id,
      listingId: l.id,
      packageId: p.id,
      buyerId: i.buyerId,
      sellerId: l.sellerId,
      grams: line.grams,
      agreedPerGram: perGram,
      status: 'confirmed',
      at,
    }
    p.grams = +(p.grams - line.grams).toFixed(2)
    move(d, p.id, l.sellerId, 'sale', -line.grams, at, id)
    if (p.grams === 0) {
      p.status = 'sold-out'
      l.status = 'sold-out'
    }
    if (quoted) d.enquiries[quoted].status = 'closed'
    d.prices.push({
      id: nextId(d, 'PR'),
      kind: 'agreed',
      grade: d.batches[p.batchId].declaredGrade,
      perGram,
      currency: 'INR',
      quantityGrams: line.grams,
      date: at,
      source: `${bizName(d, l.sellerId)} → ${bizName(d, i.buyerId)}`,
      visibility: 'parties',
      ref: id,
    })
    addEvent(d, {
      subjectId: p.id,
      type: 'ordered',
      actorId: i.buyerId,
      at,
      grams: line.grams,
      summary: `Order ${id}: ${line.grams} g sold to ${bizName(d, i.buyerId)}`,
      data: { order: id, listing: l.id },
      anchor: true,
    })
    ids.push(id)
  }
  return ok(ids[0], ids)
}

export function advanceOrder(d: DemoData, i: { orderId: string; actorId: string }): Result {
  const o = d.orders[i.orderId]
  if (!o) return fail('Order not found.')
  if (o.status === 'confirmed' && i.actorId === o.sellerId) o.status = 'dispatched'
  else if (o.status === 'dispatched' && i.actorId === o.buyerId) o.status = 'delivered'
  else return fail('Nothing to update for this order.')
  return ok(o.id)
}

// ---------- governance ----------

export function setVerification(
  d: DemoData,
  i: { businessId: string; adminId: string; verification: Business['verification']; reason: string; at?: string },
): Result {
  const at = i.at ?? nowIso()
  if (d.businesses[i.adminId]?.role !== 'admin') return fail('Only an admin can change account status.')
  const b = d.businesses[i.businessId]
  if (!b) return fail('Business not found.')
  const before = b.verification
  b.verification = i.verification
  audit(d, i.adminId, `account.${i.verification}`, b.id, `${before} → ${i.verification}: ${i.reason}`, at)
  return ok(b.id)
}

/** Admins never rewrite events; a correction is a new attributable event that references the old one. */
export function recordCorrection(
  d: DemoData,
  i: { eventId: string; adminId: string; note: string; at?: string },
): Result {
  const at = i.at ?? nowIso()
  const target = d.events.find((e) => e.id === i.eventId)
  if (!target) return fail('Event not found.')
  if (!i.note.trim()) return fail('Describe the correction.')
  addEvent(d, {
    subjectId: target.subjectId,
    type: 'correction',
    actorId: i.adminId,
    at,
    summary: `Correction to ${target.id}: ${i.note}`,
    data: { corrects: target.id, note: i.note },
    anchor: true,
  })
  audit(d, i.adminId, 'event.correction', target.id, i.note, at)
  return ok(target.id)
}

// ---------- ledger demo ----------

/** Simulates someone editing a stored block without being able to rewrite the chain after it. */
export function tamperBlock(d: DemoData, index: number): Result {
  const b = d.ledger[index]
  if (!b) return fail('Block not found.')
  const payload = JSON.parse(b.payload) as Record<string, string | number>
  if (typeof payload.grams === 'number') payload.grams = payload.grams + 250
  else payload.actor = 'BIZ-UNKNOWN'
  b.payload = JSON.stringify(payload)
  return ok(String(index))
}

export function restoreLedger(d: DemoData): Result {
  const byId = new Map(d.events.map((e) => [e.id, e]))
  for (const b of d.ledger) {
    const e = byId.get(b.eventId)
    if (e) b.payload = eventPayload(e)
  }
  return ok()
}

export const eventLabels: Record<EventType, string> = {
  registered: 'Registered',
  approved: 'Approved',
  rejected: 'Rejected',
  'transfer-initiated': 'Dispatched',
  'transfer-confirmed': 'Receipt confirmed',
  graded: 'Graded',
  processed: 'Processed',
  split: 'Split into packages',
  listed: 'Listed',
  ordered: 'Ordered',
  'loss-recorded': 'Loss recorded',
  correction: 'Correction',
}
