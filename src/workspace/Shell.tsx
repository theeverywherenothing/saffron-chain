import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Link2, RotateCcw, Search } from 'lucide-react'
import { useData, useDemo } from '../store/store'
import { roleLabel } from '../domain/selectors'
import { getUnit } from '../domain/ops'
import { ThreadMark } from '../art/Crocus'
import { cx, DemoTag } from '../ui/primitives'
import { navFor } from './nav'
import { useChain, useMe } from './lib/hooks'
import { LedgerDrawer } from './LedgerDrawer'

export default function Shell() {
  const { persona, biz } = useMe()
  const data = useData()
  const setPersona = useDemo((s) => s.setPersona)
  const setLedgerOpen = useDemo((s) => s.setLedgerOpen)
  const resetDemo = useDemo((s) => s.resetDemo)
  const toast = useDemo((s) => s.toast)
  const chain = useChain()
  const navigate = useNavigate()
  const [q, setQ] = useState('')

  const search = (e: React.FormEvent) => {
    e.preventDefault()
    const id = q.trim().toUpperCase()
    if (!id) return
    if (!getUnit(data, id)) {
      toast('error', `No batch or package with ID ${id}. Try SC-2025-014 or PKG-2025-014-A.`)
      return
    }
    setQ('')
    navigate(`/app/record/${id}`)
  }

  return (
    <div className="flex min-h-screen bg-ivory-100 text-graphite-900">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-burgundy-900 bg-burgundy-950 text-ivory-100 md:flex">
        <Link to="/" className="flex items-center gap-2 px-5 py-5" aria-label="Back to the SaffronChain story">
          <ThreadMark className="size-7" />
          <span className="font-display text-lg">SaffronChain</span>
        </Link>
        <div className="mx-5 mb-4 border-l-2 border-saffron-500 pl-3">
          <p className="text-sm font-medium text-ivory-50">{biz.name}</p>
          <p className="text-xs text-burgundy-200/80">{roleLabel[persona.role]}</p>
        </div>
        <nav aria-label="Workspace" className="flex-1 overflow-y-auto px-3">
          <ul className="grid gap-0.5">
            {navFor[persona.role].map((item) => (
              <li key={item.to}>
                <NavLink
                  to={`/app/${item.to}`}
                  className={({ isActive }) =>
                    cx(
                      'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                      isActive ? 'bg-burgundy-800 text-saffron-400' : 'text-burgundy-100/80 hover:bg-burgundy-900 hover:text-ivory-50',
                    )
                  }
                >
                  <item.icon className="size-4" aria-hidden />
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="border-t border-burgundy-900 px-5 py-4 text-xs text-burgundy-200/70">
          <Link to="/market" className="block py-0.5 hover:text-saffron-400">
            Public marketplace
          </Link>
          <Link to="/verify" className="block py-0.5 hover:text-saffron-400">
            Public verification
          </Link>
          <Link to="/app" onClick={() => setPersona(null)} className="block py-0.5 hover:text-saffron-400">
            Change persona
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center gap-3 border-b border-graphite-200 bg-ivory-100/90 px-5 py-2.5 backdrop-blur">
          <Link to="/" className="md:hidden" aria-label="Home">
            <ThreadMark className="size-7" />
          </Link>
          <label className="flex items-center gap-2 text-sm">
            <span className="sr-only">Acting as</span>
            <select
              value={persona.id}
              onChange={(e) => {
                setPersona(e.target.value)
                navigate('/app/home')
              }}
              className="h-9 rounded-md border border-graphite-300 bg-ivory-50 px-2 text-sm font-medium"
            >
              {data.personas.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({roleLabel[p.role]})
                </option>
              ))}
            </select>
          </label>
          <DemoTag />
          <form onSubmit={search} className="relative order-last basis-full sm:order-none sm:ml-auto sm:max-w-xs sm:flex-1 sm:basis-auto" role="search">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-graphite-400" aria-hidden />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Find a batch or package ID"
              aria-label="Find a batch or package by ID"
              className="h-9 w-full rounded-md border border-graphite-300 bg-ivory-50 pl-8 pr-3 font-mono text-[12px] outline-none focus:border-saffron-500"
            />
          </form>
          <button
            onClick={() => setLedgerOpen(true)}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-graphite-900 px-3 text-sm text-ivory-100 hover:bg-graphite-800"
          >
            <Link2 className="size-4 text-saffron-400" aria-hidden />
            Ledger
            <span className="font-mono text-[11px] text-graphite-400">{data.ledger.length}</span>
            <span className={cx('size-2 rounded-full', chain.valid ? 'bg-leaf-500' : 'bg-stigma-400')} aria-label={chain.valid ? 'Chain intact' : 'Chain broken'} />
          </button>
          <button
            onClick={() => {
              if (confirm('Reset all demo data to the original seed? Anything you did in this browser will be cleared.')) resetDemo()
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-md px-2 text-sm text-graphite-600 hover:bg-graphite-200/50"
          >
            <RotateCcw className="size-4" aria-hidden />
            Reset demo
          </button>
        </header>

        {/* compact nav for small screens */}
        <nav aria-label="Workspace" className="flex gap-1 overflow-x-auto border-b border-graphite-200 px-3 py-2 md:hidden">
          {navFor[persona.role].map((item) => (
            <NavLink
              key={item.to}
              to={`/app/${item.to}`}
              className={({ isActive }) => cx('whitespace-nowrap rounded px-2.5 py-1 text-sm', isActive ? 'bg-burgundy-800 text-ivory-50' : 'text-graphite-700')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 lg:px-8">
          <Outlet />
        </main>
      </div>
      <LedgerDrawer />
    </div>
  )
}
