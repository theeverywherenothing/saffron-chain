import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DemoData, Result } from '../domain/ops'
import { buildSeed, demoProgress, demoSteps } from '../domain/seed'
import type { CartLine, Persona } from '../domain/types'

export interface Toast {
  id: number
  tone: 'ok' | 'error' | 'ledger' | 'warn'
  text: string
}

interface DemoState {
  data: DemoData
  personaId: string | null
  cart: CartLine[]
  ledgerOpen: boolean
  toasts: Toast[]
  /** Increments whenever a block is appended — components can animate on change. */
  ledgerPulse: number

  /** Run any domain operation against a copy of the data; commits only when it succeeds. */
  run: (op: (d: DemoData) => Result, okText?: string) => Result
  runDemoStep: () => Result
  setPersona: (id: string | null) => void
  addToCart: (line: CartLine) => void
  setCartGrams: (listingId: string, grams: number) => void
  removeFromCart: (listingId: string) => void
  clearCart: () => void
  setLedgerOpen: (open: boolean) => void
  toast: (tone: Toast['tone'], text: string) => void
  dismissToast: (id: number) => void
  resetDemo: () => void
}

let toastId = 0

export const useDemo = create<DemoState>()(
  persist(
    (set, get) => ({
      data: buildSeed(),
      personaId: null,
      cart: [],
      ledgerOpen: false,
      toasts: [],
      ledgerPulse: 0,

      run: (op, okText) => {
        const draft = structuredClone(get().data)
        const blocksBefore = draft.ledger.length
        const r = op(draft)
        if (!r.ok) {
          get().toast('error', r.error)
          return r
        }
        const added = draft.ledger.length - blocksBefore
        set((s) => ({ data: draft, ledgerPulse: s.ledgerPulse + (added > 0 ? 1 : 0) }))
        if (okText) get().toast('ok', okText)
        if (added > 0) get().toast('ledger', `${added} block${added > 1 ? 's' : ''} anchored to the simulated ledger`)
        return r
      },

      runDemoStep: () => {
        const step = demoSteps[demoProgress(get().data)]
        if (!step) return { ok: false, error: 'The walkthrough is complete. Reset the demo to replay it.' }
        return get().run(step.run)
      },

      setPersona: (id) => set({ personaId: id, cart: [] }),

      addToCart: (line) =>
        set((s) => {
          const existing = s.cart.find((c) => c.listingId === line.listingId)
          return {
            cart: existing
              ? s.cart.map((c) => (c.listingId === line.listingId ? { ...c, grams: c.grams + line.grams } : c))
              : [...s.cart, line],
          }
        }),
      setCartGrams: (listingId, grams) =>
        set((s) => ({ cart: s.cart.map((c) => (c.listingId === listingId ? { ...c, grams } : c)) })),
      removeFromCart: (listingId) => set((s) => ({ cart: s.cart.filter((c) => c.listingId !== listingId) })),
      clearCart: () => set({ cart: [] }),

      setLedgerOpen: (open) => set({ ledgerOpen: open }),

      toast: (tone, text) => {
        const id = ++toastId
        set((s) => ({ toasts: [...s.toasts.slice(-3), { id, tone, text }] }))
        setTimeout(() => get().dismissToast(id), tone === 'error' ? 6000 : 3800)
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      resetDemo: () => {
        set({ data: buildSeed(), cart: [], ledgerPulse: 0 })
        get().toast('ok', 'Demo data restored to the original seed')
      },
    }),
    {
      name: 'saffronchain-demo-v1',
      // Bump when seed content changes; older saved state is replaced with the new seed.
      version: 2,
      migrate: () => ({ data: buildSeed(), personaId: null, cart: [] }) as never,
      partialize: (s) => ({ data: s.data, personaId: s.personaId, cart: s.cart }),
    },
  ),
)

export const useData = () => useDemo((s) => s.data)

export function usePersona(): Persona | undefined {
  return useDemo((s) => s.data.personas.find((p) => p.id === s.personaId))
}
