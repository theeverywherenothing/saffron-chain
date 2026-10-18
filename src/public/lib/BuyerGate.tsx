import type { ReactNode } from 'react'
import { useDemo, usePersona } from '../../store/store'
import { Button } from '../../ui/primitives'
import { roleLabel } from '../../domain/selectors'

/** Buying and enquiring need a buyer persona. Offer a one-click switch instead of a login wall. */
export function BuyerGate({ children, action = 'continue' }: { children: (buyerId: string) => ReactNode; action?: string }) {
  const persona = usePersona()
  const setPersona = useDemo((s) => s.setPersona)
  const cart = useDemo((s) => s.cart)
  if (persona?.role === 'buyer') return <>{children(persona.businessId)}</>
  return (
    <div className="rounded-md border border-dashed border-burgundy-700/40 bg-burgundy-100/40 p-4 text-sm">
      <p className="text-graphite-800">
        {persona
          ? `You're viewing as ${persona.name} (${roleLabel[persona.role]}). Only a buyer can ${action}.`
          : `There's no login in this demo. Pick a buyer persona to ${action}.`}
      </p>
      <Button
        className="mt-3"
        size="sm"
        onClick={() => {
          // setPersona clears the cart; keep it so a visitor doesn't lose what they picked.
          const keep = cart
          setPersona('P-BUYER')
          keep.forEach((l) => useDemo.getState().addToCart(l))
        }}
      >
        Continue as Rohan Iyer (demo buyer)
      </Button>
    </div>
  )
}
