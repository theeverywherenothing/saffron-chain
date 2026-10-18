// Demo data. Every record is fictional and labelled as demo data in the UI.
// Built by replaying the real operations so quantities, events and the ledger all reconcile.

import type { Business, Grade, Persona } from './types'
import * as op from './ops'
import type { DemoData, Result } from './ops'

const businesses: Business[] = [
  { id: 'BIZ-ADMIN', name: 'SaffronChain Review Desk', role: 'admin', place: 'Srinagar', district: 'Srinagar', contact: 'review@saffronchain.demo', verification: 'verified', joinedAt: '2025-06-01' },
  { id: 'BIZ-F01', name: 'Gulzar Family Fields', role: 'farmer', place: 'Lethpora, Pampore', district: 'Pulwama', contact: '+91 70000 10001', verification: 'verified', joinedAt: '2025-08-12' },
  { id: 'BIZ-F02', name: 'Wani Kesar Farm', role: 'farmer', place: 'Konibal, Pampore', district: 'Pulwama', contact: '+91 70000 10002', verification: 'verified', joinedAt: '2025-08-20' },
  { id: 'BIZ-F03', name: 'Bhat Saffron Growers', role: 'farmer', place: 'Chadoora', district: 'Budgam', contact: '+91 70000 10003', verification: 'verified', joinedAt: '2025-09-02' },
  { id: 'BIZ-F04', name: 'Pochal Growers Group', role: 'farmer', place: 'Pochal', district: 'Kishtwar', contact: '+91 70000 10004', verification: 'pending', joinedAt: '2026-10-09' },
  { id: 'BIZ-C01', name: 'Pampore Saffron Collective', role: 'collector', place: 'Pampore', district: 'Pulwama', contact: '+91 70000 20001', verification: 'verified', joinedAt: '2025-07-15' },
  { id: 'BIZ-P01', name: 'Dussu Grading House', role: 'processor', place: 'Dussu, Pampore', district: 'Pulwama', contact: '+91 70000 30001', verification: 'verified', joinedAt: '2025-07-01' },
  { id: 'BIZ-W01', name: 'Valley Spice Traders', role: 'wholesaler', place: 'Srinagar', district: 'Srinagar', contact: '+91 70000 40001', verification: 'verified', joinedAt: '2025-07-22' },
  { id: 'BIZ-R01', name: 'Chinar Pantry', role: 'retailer', place: 'Hauz Khas, New Delhi', district: 'Delhi', contact: '+91 70000 50001', verification: 'verified', joinedAt: '2025-09-10' },
  { id: 'BIZ-R02', name: 'Kesar & Co.', role: 'retailer', place: 'Bandra, Mumbai', district: 'Mumbai', contact: '+91 70000 50002', verification: 'pending', joinedAt: '2026-10-14' },
  { id: 'BIZ-B01', name: 'Rasoi Hospitality', role: 'buyer', place: 'Indiranagar, Bengaluru', district: 'Bengaluru', contact: '+91 70000 60001', verification: 'verified', joinedAt: '2025-11-30' },
  { id: 'BIZ-B02', name: 'Aisha Rahman', role: 'buyer', place: 'Pune', district: 'Pune', contact: 'aisha@example.demo', verification: 'verified', joinedAt: '2026-02-11' },
]

export const personas: Persona[] = [
  { id: 'P-ADMIN', name: 'Yasir Rashid', businessId: 'BIZ-ADMIN', role: 'admin', blurb: 'Reviews accounts and batch submissions, handles discrepancies, reads the audit log.' },
  { id: 'P-FARMER', name: 'Kamran Gulzar', businessId: 'BIZ-F01', role: 'farmer', blurb: 'Grows saffron in Lethpora. Registers each harvest and hands it to the collective.' },
  { id: 'P-COLLECTOR', name: 'Bashir Ahmad Lone', businessId: 'BIZ-C01', role: 'collector', blurb: 'Receives batches from growers around Pampore and confirms the weight that arrived.' },
  { id: 'P-PROCESSOR', name: 'Dr. Saima Ashraf', businessId: 'BIZ-P01', role: 'processor', blurb: 'Grades stigmas, attaches lab reports and seals batches into packages.' },
  { id: 'P-WHOLESALER', name: 'Imran Mattoo', businessId: 'BIZ-W01', role: 'wholesaler', blurb: 'Buys graded stock in bulk and sells to hotels, retailers and exporters.' },
  { id: 'P-RETAILER', name: 'Neha Kapoor', businessId: 'BIZ-R01', role: 'retailer', blurb: 'Runs a Delhi pantry store. Lists sealed tins with a QR record on every pack.' },
  { id: 'P-BUYER', name: 'Rohan Iyer', businessId: 'BIZ-B01', role: 'buyer', blurb: 'Procurement for a hotel group. Compares sellers and checks traceability before buying.' },
]

export const DEMO_BATCH = 'SC-DEMO-001'
export const DEMO_PACKAGES = ['PKG-DEMO-001-A', 'PKG-DEMO-001-B'] as const

function must(r: Result): string[] {
  if (!r.ok) throw new Error(`Seed failed: ${r.error}`)
  return r.ids ?? (r.id ? [r.id] : [])
}

/** Deterministic clock: each call advances a few hours from a start date. */
function clock(start: string) {
  let t = new Date(start).getTime()
  return (hours = 3) => {
    t += hours * 3600_000
    return new Date(t).toISOString()
  }
}

function emptyData(): DemoData {
  return {
    businesses: Object.fromEntries(businesses.map((b) => [b.id, { ...b }])),
    personas,
    batches: {},
    packages: {},
    events: [],
    transfers: {},
    movements: [],
    quality: [],
    listings: {},
    enquiries: {},
    orders: {},
    prices: [],
    ledger: [],
    audit: [],
    seq: {},
  }
}

/** Monthly reference prices per grade (demo methodology). */
function seedReferencePrices(d: DemoData) {
  const months = ['2025-12', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09']
  const base: Record<Grade, number[]> = {
    Mongra: [262, 266, 271, 270, 276, 279, 281, 280, 284, 285],
    Lachha: [214, 216, 219, 221, 220, 224, 226, 227, 229, 230],
    Guchhi: [148, 150, 151, 153, 155, 154, 157, 158, 159, 160],
  }
  let n = 0
  for (const grade of Object.keys(base) as Grade[]) {
    months.forEach((m, i) => {
      d.prices.push({
        id: `PR-REF-${String(++n).padStart(3, '0')}`,
        kind: 'reference',
        grade,
        perGram: base[grade][i],
        currency: 'INR',
        quantityGrams: 100,
        date: `${m}-28T10:00:00.000Z`,
        source: 'Demo method: median agreed price, bulk ≥ 100 g, trailing 30 days',
        visibility: 'public',
      })
    })
  }
}

export function buildSeed(): DemoData {
  const d = emptyData()
  seedReferencePrices(d)
  const at = clock('2025-11-04T05:30:00.000Z')

  const harvestDocs = (name: string) => [{ name, kind: 'harvest-note' as const }, { name: 'Field photo', kind: 'photo' as const }]

  // --- SC-2025-014: Lethpora Mongra, full journey, lab verified, split and sold ---
  must(op.registerBatch(d, { id: 'SC-2025-014', growerId: 'BIZ-F01', village: 'Lethpora', district: 'Pulwama', harvestDate: '2025-11-02', grams: 2400, grade: 'Mongra', documents: harvestDocs('Harvest note, plot 7'), at: at() }))
  must(op.reviewBatch(d, { batchId: 'SC-2025-014', reviewerId: 'BIZ-ADMIN', decision: 'approve', at: at(20) }))
  let [tr] = must(op.initiateTransfer(d, { subjectId: 'SC-2025-014', fromId: 'BIZ-F01', toId: 'BIZ-C01', at: at(6) }))
  must(op.confirmTransfer(d, { transferId: tr, receiverId: 'BIZ-C01', receivedGrams: 2390, at: at(5) }))
  ;[tr] = must(op.initiateTransfer(d, { subjectId: 'SC-2025-014', fromId: 'BIZ-C01', toId: 'BIZ-P01', at: at(30) }))
  must(op.confirmTransfer(d, { transferId: tr, receiverId: 'BIZ-P01', receivedGrams: 2390, at: at(4) }))
  must(op.recordGrading(d, { batchId: 'SC-2025-014', actorId: 'BIZ-P01', grade: 'Mongra', method: 'ISO 3632 spectrophotometry', level: 'lab-verified', crocin: 252, safranal: 34, picrocrocin: 96, moisturePct: 9.1, lab: 'Kashmir Spice Testing Lab (demo)', at: at(48) }))
  const pk014 = must(op.splitUnit(d, { unitId: 'SC-2025-014', actorId: 'BIZ-P01', parts: [1200, 600, 590], packagingType: 'Vacuum-sealed foil pouch', at: at(24) }))

  // --- SC-2025-021: Konibal Lachha ---
  must(op.registerBatch(d, { id: 'SC-2025-021', growerId: 'BIZ-F02', village: 'Konibal', district: 'Pulwama', harvestDate: '2025-11-06', grams: 1800, grade: 'Lachha', documents: harvestDocs('Harvest note, Konibal east'), at: at(10) }))
  must(op.reviewBatch(d, { batchId: 'SC-2025-021', reviewerId: 'BIZ-ADMIN', decision: 'approve', at: at(18) }))
  ;[tr] = must(op.initiateTransfer(d, { subjectId: 'SC-2025-021', fromId: 'BIZ-F02', toId: 'BIZ-C01', at: at(8) }))
  must(op.confirmTransfer(d, { transferId: tr, receiverId: 'BIZ-C01', receivedGrams: 1800, at: at(3) }))

  // --- SC-2025-033: Chadoora Mongra (reviewed, not lab) ---
  must(op.registerBatch(d, { id: 'SC-2025-033', growerId: 'BIZ-F03', village: 'Chadoora', district: 'Budgam', harvestDate: '2025-11-08', grams: 1500, grade: 'Mongra', documents: harvestDocs('Harvest note, Chadoora'), at: at(12) }))
  must(op.reviewBatch(d, { batchId: 'SC-2025-033', reviewerId: 'BIZ-ADMIN', decision: 'approve', at: at(16) }))
  ;[tr] = must(op.initiateTransfer(d, { subjectId: 'SC-2025-021', fromId: 'BIZ-C01', toId: 'BIZ-P01', at: at(10) }))
  must(op.confirmTransfer(d, { transferId: tr, receiverId: 'BIZ-P01', receivedGrams: 1796, at: at(4) }))
  ;[tr] = must(op.initiateTransfer(d, { subjectId: 'SC-2025-033', fromId: 'BIZ-F03', toId: 'BIZ-C01', at: at(6) }))
  must(op.confirmTransfer(d, { transferId: tr, receiverId: 'BIZ-C01', receivedGrams: 1500, at: at(5) }))
  ;[tr] = must(op.initiateTransfer(d, { subjectId: 'SC-2025-033', fromId: 'BIZ-C01', toId: 'BIZ-P01', at: at(20) }))
  must(op.confirmTransfer(d, { transferId: tr, receiverId: 'BIZ-P01', receivedGrams: 1500, at: at(4) }))
  must(op.recordGrading(d, { batchId: 'SC-2025-021', actorId: 'BIZ-P01', grade: 'Lachha', method: 'Visual grading against reference set', level: 'reviewed', moisturePct: 10.2, at: at(30) }))
  must(op.recordLoss(d, { unitId: 'SC-2025-021', actorId: 'BIZ-P01', grams: 6, kind: 'sample', reason: 'Retained reference sample', at: at(2) }))
  const pk021 = must(op.splitUnit(d, { unitId: 'SC-2025-021', actorId: 'BIZ-P01', parts: [895, 895], packagingType: 'Airtight tin', at: at(20) }))
  must(op.recordGrading(d, { batchId: 'SC-2025-033', actorId: 'BIZ-P01', grade: 'Mongra', method: 'Visual grading against reference set', level: 'reviewed', moisturePct: 9.8, at: at(26) }))
  const pk033 = must(op.splitUnit(d, { unitId: 'SC-2025-033', actorId: 'BIZ-P01', parts: [500, 500, 500], packagingType: 'Glass jar, 500 g', at: at(22) }))

  // --- Distribution to sellers ---
  const ship = (unit: string, from: string, to: string, received?: number) => {
    const [t] = must(op.initiateTransfer(d, { subjectId: unit, fromId: from, toId: to, at: at(8) }))
    must(op.confirmTransfer(d, { transferId: t, receiverId: to, receivedGrams: received ?? d.packages[unit].grams, at: at(30) }))
  }
  ship(pk014[0], 'BIZ-P01', 'BIZ-W01')
  ship(pk014[1], 'BIZ-P01', 'BIZ-R01')
  ship(pk014[2], 'BIZ-P01', 'BIZ-W01')
  ship(pk021[0], 'BIZ-P01', 'BIZ-W01')
  ship(pk021[1], 'BIZ-P01', 'BIZ-R01', 893)
  ship(pk033[0], 'BIZ-P01', 'BIZ-R01')
  ship(pk033[1], 'BIZ-P01', 'BIZ-W01')

  // Retailer re-packs part of a package into small tins (a package split from a package).
  const tins = must(op.splitUnit(d, { unitId: pk014[1], actorId: 'BIZ-R01', parts: [300, 300], packagingType: 'Retail tins, 2 g × 150', at: at(12) }))

  // --- Listings ---
  const L = (packageId: string, sellerId: string, title: string, description: string, askingPerGram: number, minOrderGrams: number) =>
    must(op.createListing(d, { packageId, sellerId, title, description, askingPerGram, minOrderGrams, at: at(6) }))[0]
  const lA = L(pk014[0], 'BIZ-W01', 'Lethpora Mongra, bulk lab-tested', 'Pure stigma tips from a single Lethpora harvest. Lab report attached to the batch record.', 278, 100)
  L(tins[0], 'BIZ-R01', 'Lethpora Mongra in 2 g tins', 'Sealed retail tins packed from lab-tested Lethpora stock. Every tin carries its own QR record.', 425, 2)
  const lC = L(pk021[0], 'BIZ-W01', 'Konibal Lachha, bulk', 'Stigma with part of the style attached. Reviewed grade, retained sample on file.', 226, 50)
  L(pk021[1], 'BIZ-R01', 'Konibal Lachha kitchen jar', 'Everyday cooking saffron, reviewed grade.', 335, 5)
  L(pk033[0], 'BIZ-R01', 'Chadoora Mongra, 500 g jar', 'Budgam Mongra in a glass jar, reviewed grade.', 410, 10)
  const lF = L(pk033[1], 'BIZ-W01', 'Chadoora Mongra, bulk', 'Reviewed Mongra for hotel kitchens and re-packers.', 281, 100)
  L(pk014[2], 'BIZ-W01', 'Lethpora Mongra trade lot', 'Second lot from the lab-tested Lethpora batch.', 283, 100)

  // --- Enquiries, quotes and orders ---
  const [e1] = must(op.createEnquiry(d, { listingId: lA, buyerId: 'BIZ-B01', grams: 300, message: 'Looking for 300 g a month for our three kitchens. Can you do a better rate for a standing order?', at: at(20) }))
  must(op.quoteEnquiry(d, { enquiryId: e1, sellerId: 'BIZ-W01', perGram: 268, reply: 'For 300 g we can do ₹268/g. Lab report is on the batch record.', at: at(9) }))
  must(op.placeOrder(d, { buyerId: 'BIZ-B01', lines: [{ listingId: lA, grams: 300 }], at: at(14) }))
  must(op.placeOrder(d, { buyerId: 'BIZ-B02', lines: [{ listingId: Object.keys(d.listings)[1], grams: 4 }], at: at(40) }))
  must(op.createEnquiry(d, { listingId: lC, buyerId: 'BIZ-B01', grams: 200, message: 'Is the Lachha suitable for biryani base? What is the moisture?', at: at(30) }))
  const [e3] = must(op.createEnquiry(d, { listingId: lF, buyerId: 'BIZ-B02', grams: 100, message: 'Could you split 100 g into 10 g packs?', at: at(8) }))
  must(op.quoteEnquiry(d, { enquiryId: e3, sellerId: 'BIZ-W01', perGram: 295, reply: 'Yes. Re-packing adds ₹14/g.', at: at(6) }))
  const order1 = Object.keys(d.orders)[0]
  must(op.advanceOrder(d, { orderId: order1, actorId: 'BIZ-W01' }))
  must(op.advanceOrder(d, { orderId: order1, actorId: 'BIZ-B01' }))

  // --- Older Guchhi batch in transit to the collector ---
  must(op.registerBatch(d, { id: 'SC-2025-040', growerId: 'BIZ-F01', village: 'Lethpora', district: 'Pulwama', harvestDate: '2025-11-12', grams: 800, grade: 'Guchhi', documents: harvestDocs('Harvest note, plot 3'), at: at(10) }))
  must(op.reviewBatch(d, { batchId: 'SC-2025-040', reviewerId: 'BIZ-ADMIN', decision: 'approve', at: at(12) }))

  // --- Rejected submission ---
  must(op.registerBatch(d, { id: 'SC-2025-047', growerId: 'BIZ-F02', village: 'Konibal', district: 'Pulwama', harvestDate: '2025-11-14', grams: 600, grade: 'Mongra', documents: [{ name: 'Field photo', kind: 'photo' }], notes: 'Mixed pickings from two plots', at: at(6) }))
  must(op.reviewBatch(d, { batchId: 'SC-2025-047', reviewerId: 'BIZ-ADMIN', decision: 'reject', reason: 'No harvest note, and the batch mixes two plots. Register each plot as its own batch.', at: at(14) }))

  // --- Awaiting processing at the collective ---
  must(op.registerBatch(d, { id: 'SC-2025-052', growerId: 'BIZ-F03', village: 'Chadoora', district: 'Budgam', harvestDate: '2025-11-16', grams: 1000, grade: 'Lachha', documents: harvestDocs('Harvest note, Chadoora south'), at: at(8) }))
  must(op.reviewBatch(d, { batchId: 'SC-2025-052', reviewerId: 'BIZ-ADMIN', decision: 'approve', at: at(10) }))
  ;[tr] = must(op.initiateTransfer(d, { subjectId: 'SC-2025-052', fromId: 'BIZ-F03', toId: 'BIZ-C01', at: at(6) }))
  must(op.confirmTransfer(d, { transferId: tr, receiverId: 'BIZ-C01', receivedGrams: 992, at: at(4) }))

  // Admin-side history
  must(op.setVerification(d, { businessId: 'BIZ-B02', adminId: 'BIZ-ADMIN', verification: 'verified', reason: 'ID and address checked', at: '2026-02-11T09:00:00.000Z' }))

  // --- Fresh 2026 harvest: live work for the personas ---
  const now = clock('2026-10-12T04:00:00.000Z')
  must(op.registerBatch(d, { id: 'SC-2026-002', growerId: 'BIZ-F01', village: 'Lethpora', district: 'Pulwama', harvestDate: '2026-10-11', grams: 1200, grade: 'Mongra', documents: harvestDocs('Harvest note, plot 7, 2026'), at: now() }))
  must(op.registerBatch(d, { id: 'SC-2026-005', growerId: 'BIZ-F03', village: 'Chadoora', district: 'Budgam', harvestDate: '2026-10-13', grams: 950, grade: 'Mongra', documents: harvestDocs('Harvest note, Chadoora 2026'), notes: 'First picking of the season', at: now(30) }))
  ;[tr] = must(op.initiateTransfer(d, { subjectId: 'SC-2025-040', fromId: 'BIZ-F01', toId: 'BIZ-C01', at: now(20) }))
  void tr

  return d
}

/** The SC-DEMO-001 walkthrough used by the landing simulation and mirrored in the workspace. */
export interface DemoStep {
  key: string
  label: string
  actor: string
  explains: string
  run: (d: DemoData) => Result
}

const pendingTransferOf = (d: DemoData, subjectId: string) =>
  Object.values(d.transfers).find((t) => t.subjectId === subjectId && t.status === 'pending')

export const demoSteps: DemoStep[] = [
  {
    key: 'register',
    label: 'Register the batch',
    actor: 'BIZ-F01',
    explains: 'Kamran submits 1,000 g from Pampore with a declared grade. It is recorded in the database as pending: nothing goes on the ledger yet.',
    run: (d) =>
      op.registerBatch(d, {
        id: DEMO_BATCH,
        growerId: 'BIZ-F01',
        village: 'Pampore',
        district: 'Pulwama',
        harvestDate: '2026-10-16',
        grams: 1000,
        grade: 'Mongra',
        documents: [{ name: 'Harvest note, demo plot', kind: 'harvest-note' }, { name: 'Field photo', kind: 'photo' }],
        notes: 'Demo record used in the presentation',
      }),
  },
  {
    key: 'review',
    label: 'Review and approve',
    actor: 'BIZ-ADMIN',
    explains: 'A reviewer checks the harvest note. Approval turns the submission into a confirmed record, so registration and approval are anchored as two blocks.',
    run: (d) => op.reviewBatch(d, { batchId: DEMO_BATCH, reviewerId: 'BIZ-ADMIN', decision: 'approve' }),
  },
  {
    key: 'to-collector',
    label: 'Hand over to the collector',
    actor: 'BIZ-F01',
    explains: 'The farmer dispatches; the collective confirms the weight that arrived. Custody only changes once the receiver confirms.',
    run: (d) => {
      const pending = pendingTransferOf(d, DEMO_BATCH)
      const r = pending ? ({ ok: true, id: pending.id } as Result) : op.initiateTransfer(d, { subjectId: DEMO_BATCH, fromId: 'BIZ-F01', toId: 'BIZ-C01' })
      if (!r.ok) return r
      return op.confirmTransfer(d, { transferId: r.id!, receiverId: 'BIZ-C01', receivedGrams: 1000 })
    },
  },
  {
    key: 'to-processor',
    label: 'Send to the processor',
    actor: 'BIZ-C01',
    explains: 'A second custody transfer, again two-sided. Each confirmation becomes its own block.',
    run: (d) => {
      const pending = pendingTransferOf(d, DEMO_BATCH)
      const r = pending ? ({ ok: true, id: pending.id } as Result) : op.initiateTransfer(d, { subjectId: DEMO_BATCH, fromId: 'BIZ-C01', toId: 'BIZ-P01' })
      if (!r.ok) return r
      return op.confirmTransfer(d, { transferId: r.id!, receiverId: 'BIZ-P01', receivedGrams: 1000 })
    },
  },
  {
    key: 'grade',
    label: 'Grade the stigmas',
    actor: 'BIZ-P01',
    explains: 'The grader records Mongra against a reference set. The grade moves from declared to reviewed; only a lab report would make it lab-verified.',
    run: (d) =>
      op.recordGrading(d, { batchId: DEMO_BATCH, actorId: 'BIZ-P01', grade: 'Mongra', method: 'Visual grading against reference set', level: 'reviewed', moisturePct: 9.6 }),
  },
  {
    key: 'split',
    label: 'Split into two packages',
    actor: 'BIZ-P01',
    explains: '1,000 g becomes two 500 g packages. Each child keeps a pointer to SC-DEMO-001, and the quantities must add up exactly.',
    run: (d) =>
      op.splitUnit(d, { unitId: DEMO_BATCH, actorId: 'BIZ-P01', parts: [500, 500], packagingType: 'Airtight tin, 500 g', ids: [...DEMO_PACKAGES] }),
  },
  {
    key: 'retail',
    label: 'Ship a package to the retailer',
    actor: 'BIZ-P01',
    explains: 'Package A travels on its own. Package B stays with the processor. Their histories now diverge but share one root.',
    run: (d) => {
      const pending = pendingTransferOf(d, DEMO_PACKAGES[0])
      const r = pending ? ({ ok: true, id: pending.id } as Result) : op.initiateTransfer(d, { subjectId: DEMO_PACKAGES[0], fromId: 'BIZ-P01', toId: 'BIZ-R01' })
      if (!r.ok) return r
      return op.confirmTransfer(d, { transferId: r.id!, receiverId: 'BIZ-R01', receivedGrams: 500 })
    },
  },
  {
    key: 'list',
    label: 'List it on the marketplace',
    actor: 'BIZ-R01',
    explains: 'Chinar Pantry lists the package at its own asking price. The listing can never offer more than the 500 g the package holds.',
    run: (d) =>
      op.createListing(d, {
        id: 'LST-DEMO',
        packageId: DEMO_PACKAGES[0],
        sellerId: 'BIZ-R01',
        title: 'Pampore Mongra demo batch',
        description: 'The SC-DEMO-001 walkthrough package, sold by the gram.',
        askingPerGram: 420,
        minOrderGrams: 1,
      }),
  },
  {
    key: 'buy',
    label: 'A buyer orders 20 g',
    actor: 'BIZ-B01',
    explains: 'The order draws stock down to 480 g and records an agreed price, visible to the two parties, not to the public.',
    run: (d) => op.placeOrder(d, { buyerId: 'BIZ-B01', lines: [{ listingId: 'LST-DEMO', grams: 20 }] }),
  },
]

/** Index of the next step to run, derived from the data itself (so workspace actions advance it too). */
export function demoProgress(d: DemoData): number {
  const b = d.batches[DEMO_BATCH]
  if (!b) return 0
  if (b.status === 'pending-review') return 1
  if (b.status === 'rejected') return 1
  const pkgA = d.packages[DEMO_PACKAGES[0]]
  if (!pkgA) {
    if (b.status === 'processed') return 5
    if (b.custodianId === 'BIZ-F01') return 2
    if (b.custodianId === 'BIZ-C01') return 3
    return 4
  }
  if (pkgA.custodianId === 'BIZ-P01') return 6
  if (!d.listings['LST-DEMO']) return 7
  if (!Object.values(d.orders).some((o) => o.listingId === 'LST-DEMO')) return 8
  return 9
}
