import type { DemoData } from '../../domain/ops'
import { batchOf, latestReference } from '../../domain/selectors'
import type { Listing } from '../../domain/types'

/** Everything a listing row needs, joined from listing → package → batch → seller. */
export function listingView(d: DemoData, l: Listing) {
  const pkg = d.packages[l.packageId]
  const batch = batchOf(d, l.packageId)!
  const seller = d.businesses[l.sellerId]
  const ref = latestReference(d, batch.declaredGrade)
  return {
    listing: l,
    pkg,
    batch,
    seller,
    ref,
    available: pkg?.grams ?? 0,
    grade: batch.declaredGrade,
    evidence: batch.evidence,
    origin: `${batch.village}, ${batch.district}`,
  }
}

export type ListingView = ReturnType<typeof listingView>
