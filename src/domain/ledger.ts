import type { Block, TraceEvent } from './types'
import { sha256 } from './sha256'

export const GENESIS_PREV = '0'.repeat(64)

/** Only IDs, quantities, type and evidence hashes go on the ledger — never personal details. */
export function eventPayload(e: TraceEvent): string {
  const safe: Record<string, string | number> = {
    event: e.id,
    type: e.type,
    subject: e.subjectId,
    batch: e.batchId,
    actor: e.actorId,
    at: e.at,
  }
  if (e.grams !== undefined) safe.grams = e.grams
  for (const k of ['docHash', 'parent', 'children', 'to', 'from', 'received', 'grade', 'listing', 'order']) {
    if (e.data[k] !== undefined) safe[k] = e.data[k]
  }
  return JSON.stringify(safe)
}

export function blockHash(index: number, at: string, prevHash: string, payload: string): string {
  return sha256(`${index}|${at}|${prevHash}|${payload}`)
}

export function makeBlock(chain: Block[], e: TraceEvent): Block {
  const index = chain.length
  const prevHash = index === 0 ? GENESIS_PREV : chain[index - 1].hash
  const payload = eventPayload(e)
  return { index, at: e.at, eventId: e.id, payload, prevHash, hash: blockHash(index, e.at, prevHash, payload) }
}

export type BlockCheck = {
  index: number
  /** Stored hash matches the recomputed hash of the block's own contents. */
  selfOk: boolean
  /** prevHash matches the recomputed hash of the previous block. */
  linkOk: boolean
  /** Block and every block before it are intact. */
  valid: boolean
  recomputed: string
}

/**
 * A block is trustworthy only if its own contents hash to its stored hash, it links to the
 * previous block's *recomputed* hash, and everything before it is trustworthy — so one edit
 * invalidates every later block.
 */
export function verifyChain(chain: Block[]): BlockCheck[] {
  const out: BlockCheck[] = []
  let prevRecomputed = GENESIS_PREV
  let allPrevValid = true
  for (const b of chain) {
    const recomputed = blockHash(b.index, b.at, b.prevHash, b.payload)
    const selfOk = recomputed === b.hash
    const linkOk = b.prevHash === prevRecomputed
    const valid: boolean = allPrevValid && selfOk && linkOk
    out.push({ index: b.index, selfOk, linkOk, valid, recomputed })
    allPrevValid = valid
    prevRecomputed = recomputed
  }
  return out
}

export const shortHash = (h: string, n = 6) => `${h.slice(0, n)}…${h.slice(-4)}`
