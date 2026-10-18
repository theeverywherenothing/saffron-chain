import { useMemo } from 'react'
import { useData, useDemo, usePersona } from '../../store/store'
import { chainStatus } from '../../domain/selectors'
import type { Business, Persona } from '../../domain/types'

/** The active persona and its business. Workspace routes only render when a persona is set. */
export function useMe(): { persona: Persona; biz: Business } {
  const persona = usePersona()
  const data = useData()
  if (!persona) throw new Error('No persona selected')
  return { persona, biz: data.businesses[persona.businessId] }
}

export function useRun() {
  return useDemo((s) => s.run)
}

export function useChain() {
  const data = useData()
  return useMemo(() => chainStatus(data), [data])
}

export function businessesByRole(data: ReturnType<typeof useData>, roles: Business['role'][]) {
  return Object.values(data.businesses).filter((b) => roles.includes(b.role) && b.verification === 'verified')
}

/** Who a participant normally hands stock to next. */
export const nextHop: Record<Business['role'], Business['role'][]> = {
  farmer: ['collector', 'processor'],
  collector: ['processor', 'collector'],
  processor: ['wholesaler', 'retailer'],
  wholesaler: ['retailer', 'wholesaler'],
  retailer: ['retailer', 'wholesaler'],
  buyer: [],
  admin: [],
}
