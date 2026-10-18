// Domain model for the SaffronChain demo. Vocabulary follows GLOSSARY.md.

export type Role =
  | 'admin'
  | 'farmer'
  | 'collector'
  | 'processor'
  | 'wholesaler'
  | 'retailer'
  | 'buyer'

export type Verification = 'verified' | 'pending' | 'suspended' | 'rejected'

export interface Business {
  id: string
  name: string
  role: Role
  place: string
  district: string
  contact: string
  verification: Verification
  joinedAt: string
}

export interface Persona {
  id: string
  name: string
  businessId: string
  role: Role
  blurb: string
}

/** Kashmiri trade grades. Declared unless a quality record says otherwise. */
export type Grade = 'Mongra' | 'Lachha' | 'Guchhi'
export type EvidenceLevel = 'declared' | 'reviewed' | 'lab-verified'

export type BatchStatus =
  | 'pending-review'
  | 'approved'
  | 'rejected'
  | 'in-transit'
  | 'processed'
  | 'split'

export interface DocRef {
  id: string
  name: string
  kind: 'harvest-note' | 'lab-report' | 'grading-sheet' | 'photo' | 'invoice'
  /** Simulated content hash — the file itself is not stored. */
  hash: string
}

export interface Batch {
  id: string
  growerId: string
  village: string
  district: string
  harvestDate: string
  initialGrams: number
  /** Grams this record currently holds (after transfers, losses and splits). */
  grams: number
  declaredGrade: Grade
  evidence: EvidenceLevel
  status: BatchStatus
  custodianId: string
  documents: DocRef[]
  notes?: string
  createdAt: string
}

export type PackageStatus = 'in-stock' | 'in-transit' | 'listed' | 'sold-out' | 'split'

export interface Pack {
  id: string
  /** Direct parent: a batch id or a package id. */
  parentId: string
  /** Root source batch. */
  batchId: string
  grams: number
  /** Grams sealed into the package at creation. */
  netGrams: number
  packagingType: string
  packagedAt: string
  custodianId: string
  status: PackageStatus
}

export type EventType =
  | 'registered'
  | 'approved'
  | 'rejected'
  | 'transfer-initiated'
  | 'transfer-confirmed'
  | 'graded'
  | 'processed'
  | 'split'
  | 'listed'
  | 'ordered'
  | 'loss-recorded'
  | 'correction'

export interface TraceEvent {
  id: string
  /** The batch or package the event is about. */
  subjectId: string
  /** Root batch of the subject. */
  batchId: string
  type: EventType
  actorId: string
  at: string
  grams?: number
  summary: string
  data: Record<string, string | number>
  /** Ledger block index once anchored. Pending / rejected submissions stay off-ledger. */
  blockIndex?: number
}

export type TransferStatus = 'pending' | 'confirmed' | 'cancelled'

export interface Transfer {
  id: string
  subjectId: string
  fromId: string
  toId: string
  grams: number
  receivedGrams?: number
  status: TransferStatus
  initiatedAt: string
  confirmedAt?: string
  note?: string
}

export type MovementKind =
  | 'registration'
  | 'transfer-out'
  | 'transfer-in'
  | 'split-out'
  | 'split-in'
  | 'loss'
  | 'sample'
  | 'sale'

export interface Movement {
  id: string
  unitId: string
  holderId: string
  kind: MovementKind
  /** Signed: additions positive, removals negative. */
  grams: number
  at: string
  ref: string
}

export interface QualityRecord {
  id: string
  batchId: string
  grade: Grade
  method: string
  level: EvidenceLevel
  /** ISO 3632 style colouring strength / aroma / bitterness, where measured. */
  crocin?: number
  safranal?: number
  picrocrocin?: number
  moisturePct?: number
  lab?: string
  docHash: string
  recordedBy: string
  at: string
}

export type ListingStatus = 'active' | 'paused' | 'sold-out'

export interface Listing {
  id: string
  packageId: string
  sellerId: string
  title: string
  description: string
  askingPerGram: number
  minOrderGrams: number
  status: ListingStatus
  createdAt: string
}

export type EnquiryStatus = 'open' | 'quoted' | 'closed'

export interface Enquiry {
  id: string
  listingId: string
  buyerId: string
  grams: number
  message: string
  status: EnquiryStatus
  quotePerGram?: number
  reply?: string
  createdAt: string
}

export type OrderStatus = 'confirmed' | 'dispatched' | 'delivered'

export interface Order {
  id: string
  listingId: string
  packageId: string
  buyerId: string
  sellerId: string
  grams: number
  agreedPerGram: number
  status: OrderStatus
  at: string
}

export type PriceKind = 'reference' | 'asking' | 'quoted' | 'agreed'

export interface PriceRecord {
  id: string
  kind: PriceKind
  grade: Grade
  perGram: number
  currency: 'INR'
  quantityGrams: number
  date: string
  source: string
  /** Agreed and quoted prices are visible only to the parties and admins. */
  visibility: 'public' | 'parties'
  ref?: string
}

export interface Block {
  index: number
  at: string
  eventId: string
  /** Canonical JSON of the off-chain-safe event fields. */
  payload: string
  prevHash: string
  hash: string
}

export interface AuditLog {
  id: string
  at: string
  actorId: string
  action: string
  target: string
  detail: string
}

export interface CartLine {
  listingId: string
  grams: number
}

export type Unit = (Batch & { kind: 'batch' }) | (Pack & { kind: 'package' })
