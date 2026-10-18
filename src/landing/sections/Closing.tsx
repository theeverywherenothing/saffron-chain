import { Link } from 'react-router-dom'
import { gsap } from '../../gsap'
import { useDemo } from '../../store/store'
import { SectionHead } from '../parts-b/SectionHead'
import { ThreadMark } from '../../art/Crocus'

const benefits = [
  'Growers can show where and when a batch was harvested, with documents attached rather than claims alone.',
  'Every handover records who sent what, who received it, and any shortfall, so stock reconciles at each step.',
  'Packages keep their link to the source batch however many times they are split.',
  'Buyers can tell a declared grade from a reviewed or lab-verified one before they enquire.',
  'Reference, asking and agreed prices are kept apart, so price talk has a common footing.',
]

const limits = [
  'The ledger is a hash chain in your browser. It has no peers, network or consensus.',
  'There is no login. Personas stand in for accounts, and nothing is enforced by a server.',
  'Data lives in this browser’s local storage. Resetting the demo restores the seed.',
  'Batches can be split but not merged, so every package has exactly one source batch.',
  'Grades are declared unless a reviewer or lab report says otherwise. The ledger cannot prove the saffron is genuine.',
  'The reference price uses a demo method over fictional trades.',
]

const phases = [
  ['Public website', 'Homepage, marketplace preview, traceability lookup, join-the-network.'],
  ['Accounts and roles', 'Sign-up, business profiles, sessions, permissions enforced on the server.'],
  ['Batches and inventory', 'Registration, review, transfers, reconciliation, package splitting.'],
  ['Marketplace', 'Inventory-linked listings, filters, enquiries and quotations.'],
  ['Evidence and governance', 'Document storage, reviewer workflow, audit logs, disputes.'],
  ['Real ledger', 'A permissioned network, transaction confirmation, recovery and reconciliation.'],
  ['Pilot', 'A small group of real growers and buyers in Pampore, then production hardening.'],
]

export default function Closing() {
  const resetDemo = useDemo((s) => s.resetDemo)

  const replay = () => {
    resetDemo()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    gsap.to(window, { duration: reduced ? 0 : 1.4, scrollTo: { y: 0 }, ease: 'power2.inOut' })
  }

  return (
    <section id="next" data-tone="dark" className="khatamband bg-burgundy-950 text-ivory-100">
      <div className="mx-auto max-w-[1400px] px-5 pb-16 pt-28 sm:px-8">
        <SectionHead id="next" dark title="A traceable record is the start, not the proof.">
          SaffronChain gives everyone in the chain a shared, attributable record and a marketplace built on it. Here's what
          that offers, what this demo only simulates, and the order we would build the real platform in.
        </SectionHead>

        <div className="mt-16 grid gap-12 lg:grid-cols-3">
          <div>
            <h3 className="font-display text-2xl text-saffron-400">What it offers</h3>
            <ul className="mt-5 space-y-4 text-[15px] leading-relaxed text-burgundy-100">
              {benefits.map((b) => (
                <li key={b} className="flex gap-3">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 rotate-45 bg-saffron-500" />
                  {b}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-display text-2xl text-saffron-400">What this demo simulates</h3>
            <ul className="mt-5 space-y-4 text-[15px] leading-relaxed text-burgundy-100">
              {limits.map((b) => (
                <li key={b} className="flex gap-3">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 rotate-45 border border-saffron-500" />
                  {b}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-display text-2xl text-saffron-400">What we build next</h3>
            <ol className="mt-5 space-y-3">
              {phases.map(([t, d], i) => (
                <li key={t} className="grid grid-cols-[1.75rem_1fr] gap-x-2">
                  <span className="num font-display text-lg leading-6 text-saffron-500">{i + 1}</span>
                  <span>
                    <span className="block text-[15px] font-medium text-ivory-50">{t}</span>
                    <span className="block text-sm leading-relaxed text-burgundy-200">{d}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-20 flex flex-col items-start gap-6 border-t border-burgundy-800 pt-12 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl font-display text-3xl leading-tight text-ivory-50 sm:text-4xl">
            Step inside as a grower, a grader or a buyer.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/app"
              className="inline-flex h-12 items-center rounded-md bg-saffron-500 px-6 font-semibold text-burgundy-950 hover:bg-saffron-400"
            >
              Open the workspace
            </Link>
            <button
              onClick={replay}
              className="inline-flex h-12 items-center rounded-md border border-ivory-100/30 px-6 font-medium text-ivory-50 hover:border-ivory-100/70"
            >
              Replay the demo
            </button>
          </div>
        </div>
      </div>

      <footer className="border-t border-burgundy-900">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-4 px-5 py-8 text-sm text-burgundy-200 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span className="flex items-center gap-2">
            <ThreadMark className="size-5" />
            <span className="font-display text-base text-ivory-100">SaffronChain</span>
            <span>is an interactive demo.</span>
          </span>
          <p className="max-w-2xl">
            Every person, business, batch and price shown is fictional demo data. Hashes and ledger entries are simulated.
            Nothing here is an offer to sell.
          </p>
        </div>
      </footer>
    </section>
  )
}
