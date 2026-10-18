import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { Wordmark } from '../art/Crocus'
import { useDemo, usePersona } from '../store/store'
import { cx, DemoTag } from '../ui/primitives'
import { roleLabel } from '../domain/selectors'

const nav = [
  { to: '/market', label: 'Marketplace' },
  { to: '/verify', label: 'Verify a package' },
  { to: '/app', label: 'Workspace' },
]

export function PublicLayout() {
  const persona = usePersona()
  const cartCount = useDemo((s) => s.cart.length)
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-dvh flex-col bg-ivory-100 text-graphite-900">
      <header className="sticky top-0 z-40 border-b border-ivory-300/70 bg-ivory-100/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Link to="/" aria-label="SaffronChain home">
            <Wordmark />
          </Link>
          <DemoTag className="hidden sm:inline-flex" />
          <nav aria-label="Main" className="ml-2 hidden items-center gap-1 md:flex">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  cx(
                    'rounded px-3 py-1.5 text-sm transition-colors',
                    isActive ? 'text-burgundy-800 underline decoration-saffron-500 decoration-2 underline-offset-[6px]' : 'text-graphite-700 hover:text-burgundy-800',
                  )
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {persona ? (
              <Link
                to="/app"
                className="hidden items-center gap-2 rounded-full border border-graphite-300 py-1 pl-1 pr-3 text-xs hover:border-burgundy-700 sm:flex"
                title="Switch persona in the workspace"
              >
                <span className="grid size-6 place-items-center rounded-full bg-burgundy-800 text-[10px] font-semibold text-ivory-50">
                  {persona.name
                    .split(' ')
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join('')}
                </span>
                <span>
                  <span className="font-medium">{persona.name}</span>
                  <span className="text-graphite-600">, {roleLabel[persona.role]}</span>
                </span>
              </Link>
            ) : (
              <Link to="/app" className="hidden rounded px-3 py-1.5 text-sm text-graphite-700 hover:text-burgundy-800 sm:block">
                Choose persona
              </Link>
            )}
            <Link
              to="/checkout"
              className="relative grid size-9 place-items-center rounded-md text-burgundy-800 hover:bg-burgundy-100"
              aria-label={`Cart, ${cartCount} item${cartCount === 1 ? '' : 's'}`}
            >
              <ShoppingBag className="size-5" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-full bg-saffron-500 text-[10px] font-bold text-burgundy-950">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
        <nav aria-label="Main (mobile)" className="flex gap-1 overflow-x-auto px-3 pb-2 md:hidden">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                cx('whitespace-nowrap rounded-full px-3 py-1 text-sm', isActive ? 'bg-burgundy-800 text-ivory-50' : 'bg-ivory-200 text-graphite-800')
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-16 bg-burgundy-950 text-ivory-200">
        <div className="khatamband">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <Wordmark tone="light" />
              <p className="mt-3 max-w-md text-sm leading-relaxed text-ivory-300">
                This is a demonstration. Every business, batch, price and order here is fictional demo data stored in your browser. Ledger
                entries are simulated: real hashes, but no network or consensus. No payment is ever taken.
              </p>
            </div>
            <div className="text-sm">
              <p className="font-medium text-ivory-50">Explore</p>
              <ul className="mt-2 space-y-1.5 text-ivory-300">
                <li><Link className="hover:text-saffron-400" to="/">How it works</Link></li>
                <li><Link className="hover:text-saffron-400" to="/market">Marketplace</Link></li>
                <li><Link className="hover:text-saffron-400" to="/verify">Verify a package</Link></li>
                <li><Link className="hover:text-saffron-400" to="/app">Join the network (demo)</Link></li>
              </ul>
            </div>
            <div className="text-sm">
              <p className="font-medium text-ivory-50">Disclosures</p>
              <ul className="mt-2 space-y-1.5 text-ivory-300">
                <li><span title="Placeholder for the final platform">Privacy policy (placeholder)</span></li>
                <li><span title="Placeholder for the final platform">Terms of use (placeholder)</span></li>
                <li>Grades are declared by sellers unless marked reviewed or lab verified.</li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
