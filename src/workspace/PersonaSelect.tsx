import { Link, useNavigate } from 'react-router-dom'
import { useData, useDemo } from '../store/store'
import { roleLabel } from '../domain/selectors'
import { Wordmark } from '../art/Crocus'
import { DemoTag } from '../ui/primitives'
import type { Role } from '../domain/types'

/** Order follows the supply chain, admin last. */
const order: Role[] = ['farmer', 'collector', 'processor', 'wholesaler', 'retailer', 'buyer', 'admin']

export default function PersonaSelect() {
  const data = useData()
  const setPersona = useDemo((s) => s.setPersona)
  const current = useDemo((s) => s.personaId)
  const navigate = useNavigate()
  const personas = [...data.personas].sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role))

  return (
    <div className="khatamband-ink min-h-screen bg-ivory-100">
      <header className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-5">
        <Link to="/" aria-label="Back to the SaffronChain story">
          <Wordmark />
        </Link>
        <nav className="ml-auto flex items-center gap-4 text-sm text-graphite-700">
          <Link to="/market" className="hover:text-burgundy-800">
            Marketplace
          </Link>
          <Link to="/verify" className="hover:text-burgundy-800">
            Verify a package
          </Link>
          <Link to="/" className="hover:text-burgundy-800">
            Back to the story
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-20 pt-8">
        <div className="max-w-2xl">
          <DemoTag>Demo identities, no sign-in</DemoTag>
          <h1 className="mt-4 font-display text-5xl font-medium leading-[1.05] tracking-tight text-burgundy-900">Choose who you are today</h1>
          <p className="mt-4 text-lg leading-relaxed text-graphite-700">
            Each persona sees the dashboard for one participant in the chain. Everything runs in this browser on shared demo data, so an action
            taken as the farmer shows up for the collector, the reviewer and the buyer. Switch at any time from the top bar.
          </p>
        </div>

        <ol className="mt-12 grid gap-px overflow-hidden rounded-xl border border-graphite-200 bg-graphite-200 sm:grid-cols-2 lg:grid-cols-3">
          {personas.map((p, i) => {
            const biz = data.businesses[p.businessId]
            const isAdmin = p.role === 'admin'
            return (
              <li key={p.id} className={isAdmin ? 'sm:col-span-2 lg:col-span-3' : undefined}>
                <button
                  onClick={() => {
                    setPersona(p.id)
                    navigate('/app/home')
                  }}
                  className="group relative flex h-full w-full flex-col items-start gap-3 bg-ivory-50 p-6 text-left transition-colors hover:bg-saffron-100/60 focus-visible:z-10"
                >
                  <div className="flex w-full items-baseline gap-3">
                    {!isAdmin && <span className="font-display text-sm text-saffron-600">{i + 1}</span>}
                    <span className="text-sm font-medium text-burgundy-800">{roleLabel[p.role]}</span>
                    {current === p.id && <span className="ml-auto text-xs text-leaf-600">Current</span>}
                  </div>
                  <div>
                    <p className="font-display text-2xl text-graphite-900">{p.name}</p>
                    <p className="text-sm text-graphite-600">
                      {biz.name}, {biz.place}
                    </p>
                  </div>
                  <p className="text-[15px] leading-relaxed text-graphite-700">{p.blurb}</p>
                  <span className="mt-auto pt-2 text-sm font-semibold text-burgundy-800 underline decoration-burgundy-800/0 underline-offset-4 transition group-hover:decoration-burgundy-800/60">
                    Continue as {p.name}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        <p className="mt-6 text-sm text-graphite-600">
          Numbers mark each participant's position in the supply chain. The review desk sits outside it and oversees every step.
        </p>
      </main>
    </div>
  )
}
