import { useMemo, useRef } from 'react'
import { gsap, useGSAP } from '../../gsap'
import { useData } from '../../store/store'
import { GENESIS_PREV, shortHash } from '../../domain/ledger'
import { KhatambandTile } from '../../art/Khatamband'
import { SectionHead } from '../parts-b/SectionHead'
import { LiveChain } from '../parts-b/LiveChain'
import { SimulatedTag } from '../../ui/primitives'

const HEX = '0123456789abcdef'

const captions = [
  {
    title: 'An event is recorded',
    body: 'A collector confirms receipt of a batch. Only IDs, quantities and the event type are prepared for the ledger. Names, phone numbers and documents stay in the database.',
  },
  {
    title: 'The record is fingerprinted',
    body: 'SHA-256 turns the record into 64 hexadecimal characters. Change a single digit of the weight and the fingerprint changes completely.',
  },
  {
    title: 'The fingerprint is sealed into a block',
    body: "Each block also carries the previous block's fingerprint. That thread is what makes it a chain: a block cannot be edited without breaking the link that points to it.",
  },
  {
    title: 'Blocks form a chain',
    body: 'Every confirmed event since the first registration sits in one sequence. Anyone holding a copy can recompute the fingerprints and spot an edit anywhere in the history.',
  },
]

export default function LedgerScene() {
  const data = useData()
  const root = useRef<HTMLElement>(null)
  const hashRef = useRef<HTMLSpanElement>(null)

  // A real block from the seeded ledger: the first confirmed custody transfer.
  const { block, prev, lines, strip } = useMemo(() => {
    const i = Math.max(1, data.ledger.findIndex((b) => b.payload.includes('"transfer-confirmed"')))
    const block = data.ledger[i]
    const prev = data.ledger[i - 1]
    const obj = JSON.parse(block.payload) as Record<string, string | number>
    const lines = Object.entries(obj).map(([k, v]) => [k, typeof v === 'number' ? String(v) : `"${v}"`])
    const strip = data.ledger.slice(Math.max(0, i - 3), i + 4)
    return { block, prev, lines, strip }
    // The explanation uses the seeded block; it should not jump around while people tamper below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.ledger.length])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      const renderHash = (p: number) => {
        if (!hashRef.current) return
        const reveal = Math.floor(p * 64)
        const tick = Math.floor(p * 400)
        let s = ''
        for (let j = 0; j < 64; j++) s += j < reveal ? block.hash[j] : HEX[(j * 7 + tick * 13 + j * tick) % 16]
        hashRef.current.textContent = s
      }

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        renderHash(0)
        const proxy = { p: 0 }
        const tl = gsap.timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: {
            trigger: '.ledger-stage',
            start: 'top top+=56',
            end: '+=2600',
            pin: true,
            scrub: 0.6,
          },
        })
        const showCaption = (n: number, at: string) => {
          tl.to('.ledger-caption', { autoAlpha: 0, y: -8, duration: 0.3 }, at)
          tl.to(`.ledger-caption-${n}`, { autoAlpha: 1, y: 0, duration: 0.4 }, `${at}+=0.2`)
          tl.to('.ledger-step', { color: '#8a8d96', duration: 0.2 }, at)
          tl.to(`.ledger-step-${n}`, { color: '#e9a23b', duration: 0.2 }, at)
        }
        gsap.set('.ledger-caption', { autoAlpha: 0, y: 8 })
        gsap.set('.ledger-caption-0', { autoAlpha: 1, y: 0 })
        gsap.set('.ledger-step-0', { color: '#e9a23b' })

        // 1 — the record
        tl.from('.ledger-json-line', { autoAlpha: 0, x: -16, stagger: 0.12, duration: 0.5 })
        tl.addLabel('hash', '+=0.4')
        // 2 — hashing
        showCaption(1, 'hash')
        tl.fromTo('.ledger-wire-1', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.6, ease: 'none' }, 'hash')
        tl.from('.ledger-hash-panel', { autoAlpha: 0.15, duration: 0.4 }, 'hash')
        tl.to(proxy, { p: 1, duration: 1.6, ease: 'none', onUpdate: () => renderHash(proxy.p) }, 'hash+=0.4')
        tl.addLabel('block', '+=0.4')
        // 3 — the block
        showCaption(2, 'block')
        tl.fromTo('.ledger-wire-2', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.6, ease: 'none' }, 'block')
        tl.from('.ledger-block-panel', { autoAlpha: 0.15, duration: 0.4 }, 'block')
        tl.from('.ledger-block-tile', { scale: 0.6, rotate: -45, autoAlpha: 0, duration: 0.8, ease: 'back.out(1.4)' }, 'block+=0.3')
        tl.from('.ledger-block-field', { autoAlpha: 0, y: 6, stagger: 0.15, duration: 0.4 }, 'block+=0.6')
        tl.fromTo('.ledger-prev-thread', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.8 }, 'block+=0.9')
        tl.addLabel('chain', '+=0.5')
        // 4 — the chain
        showCaption(3, 'chain')
        tl.from('.ledger-strip-tile', { autoAlpha: 0, y: 18, stagger: 0.12, duration: 0.5 }, 'chain')
        tl.fromTo('.ledger-strip-thread', { drawSVG: '0%' }, { drawSVG: '100%', stagger: 0.12, duration: 0.4, ease: 'none' }, 'chain+=0.2')
        tl.to('.ledger-strip-current', { backgroundColor: 'rgba(233,162,59,0.16)', duration: 0.4 }, 'chain+=1')
        tl.to({}, { duration: 0.6 })
      })

      mm.add('(max-width: 1023px), (prefers-reduced-motion: reduce)', () => {
        renderHash(1)
        gsap.set('.ledger-caption', { autoAlpha: 1, y: 0 })
      })
    },
    { scope: root, dependencies: [block.hash] },
  )

  return (
    <section ref={root} id="ledger" data-tone="dark" className="khatamband relative bg-graphite-950 text-ivory-100">
      <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-28 sm:px-8">
        <SectionHead id="ledger" dark title="A ledger is a chain of fingerprints.">
          SaffronChain keeps its working records in a database. Selected events are then fingerprinted and chained, so
          any later edit to the history can be detected. Scroll through how one real event from the demo data becomes a
          block.
        </SectionHead>
      </div>

      {/* Pinned explanation */}
      <div className="ledger-stage relative mx-auto flex max-w-[1400px] flex-col justify-center px-5 py-6 sm:px-8 lg:h-[calc(100vh-56px)]">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto_1fr_auto_1.1fr] lg:items-center lg:gap-0">
          {/* 1 — event record */}
          <div className="rounded-lg border border-graphite-700 bg-graphite-900/90 p-5">
            <p className="text-sm text-graphite-400">Event record, as sent to the ledger</p>
            <pre className="mt-3 overflow-x-auto font-mono text-[12.5px] leading-6">
              <span className="ledger-json-line block text-graphite-400">{'{'}</span>
              {lines.map(([k, v]) => (
                <span key={k} className="ledger-json-line block pl-4">
                  <span className="text-saffron-400">"{k}"</span>
                  <span className="text-graphite-400">: </span>
                  <span className="text-ivory-100">{v}</span>
                </span>
              ))}
              <span className="ledger-json-line block text-graphite-400">{'}'}</span>
            </pre>
            <p className="mt-3 border-t border-graphite-700 pt-3 text-xs leading-relaxed text-graphite-400">
              Stays off-chain: grower and buyer names, phone numbers, addresses, prices agreed in private, and the
              documents themselves. Only a document's hash is referenced.
            </p>
          </div>

          <Wire className="ledger-wire-1" />

          {/* 2 — hashing */}
          <div className="ledger-hash-panel rounded-lg border border-graphite-700 bg-graphite-900/90 p-5">
            <p className="flex items-center justify-between text-sm text-graphite-400">
              <span>SHA-256 fingerprint</span>
              <span className="font-mono text-[11px] text-graphite-600">256 bits, 64 hex characters</span>
            </p>
            <p className="mt-4 break-all font-mono text-[15px] leading-7 tracking-wide text-saffron-400">
              <span ref={hashRef}>{block.hash}</span>
            </p>
            <p className="mt-4 text-xs leading-relaxed text-graphite-400">
              Computed in your browser from <span className="font-mono">index | timestamp | previous hash | record</span>.
              Same input, same fingerprint, every time.
            </p>
          </div>

          <Wire className="ledger-wire-2" />

          {/* 3 — the block */}
          <div className="ledger-block-panel relative rounded-lg border border-saffron-500/30 bg-graphite-900/90 p-5">
            <div className="flex items-start gap-5">
              <div className="relative shrink-0">
                <KhatambandTile className="ledger-block-tile size-24" />
                <span className="absolute inset-0 grid place-items-center font-mono text-sm text-saffron-400">#{block.index}</span>
              </div>
              <dl className="grid min-w-0 gap-2 text-sm">
                <div className="ledger-block-field">
                  <dt className="text-graphite-400">Block</dt>
                  <dd className="font-mono text-ivory-100">#{block.index}, {new Date(block.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</dd>
                </div>
                <div className="ledger-block-field">
                  <dt className="text-graphite-400">This block's hash</dt>
                  <dd className="font-mono text-saffron-400">{shortHash(block.hash, 12)}</dd>
                </div>
                <div className="ledger-block-field">
                  <dt className="text-graphite-400">Previous block's hash (#{prev?.index ?? '—'})</dt>
                  <dd className="font-mono text-stigma-400">{shortHash(prev?.hash ?? GENESIS_PREV, 12)}</dd>
                </div>
              </dl>
            </div>
            <svg className="pointer-events-none absolute -top-9 left-10 hidden h-9 w-48 overflow-visible lg:block" aria-hidden>
              <path className="ledger-prev-thread" d="M0 34 C 30 0, 120 0, 180 -6" fill="none" stroke="#d4323a" strokeWidth="2" strokeLinecap="round" />
              <text x="184" y="-4" className="fill-graphite-400 font-mono text-[11px]">to #{prev?.index}</text>
            </svg>
          </div>
        </div>

        {/* 4 — the chain */}
        <div className="mt-10 overflow-x-auto pb-2">
          <ol className="flex min-w-max items-center">
            {strip.map((b, n) => (
              <li key={b.index} className="flex items-center">
                {n > 0 && (
                  <svg viewBox="0 0 48 12" className="h-3 w-12" aria-hidden>
                    <path className="ledger-strip-thread" d="M0 6 C 16 0, 32 12, 48 6" fill="none" stroke="#b5161e" strokeWidth="2" />
                  </svg>
                )}
                <div
                  className={`ledger-strip-tile flex items-center gap-3 rounded-md border px-3 py-2 ${
                    b.index === block.index ? 'ledger-strip-current border-saffron-500/60' : 'border-graphite-700'
                  }`}
                >
                  <KhatambandTile className="size-9" stroke={b.index === block.index ? '#e9a23b' : '#8a8d96'} />
                  <div className="font-mono text-[11px] leading-5">
                    <div className="text-ivory-100">#{b.index} {(JSON.parse(b.payload) as { type: string }).type}</div>
                    <div className="text-graphite-400">{shortHash(b.hash, 6)}</div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* captions */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[auto_1fr] lg:items-start">
          <ol className="flex gap-4 font-mono text-xs lg:flex-col lg:gap-1.5" aria-label="Stages">
            {captions.map((c, n) => (
              <li key={c.title} className={`ledger-step ledger-step-${n} text-graphite-400`}>
                {n + 1}. {c.title.split(' ').slice(-1)[0]}
              </li>
            ))}
          </ol>
          <div className="relative grid">
            {captions.map((c, n) => (
              <div key={c.title} className={`ledger-caption ledger-caption-${n} max-w-2xl lg:[grid-area:1/1]`}>
                <p className="font-display text-2xl text-ivory-50">{c.title}</p>
                <p className="mt-1 text-[15px] leading-relaxed text-graphite-300">{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-5 pb-28 pt-16 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-3xl text-ivory-50 sm:text-4xl">Try to change history.</h3>
            <p className="mt-2 max-w-xl text-graphite-300">
              These are the latest blocks of the live demo ledger. Every action you take in the simulation or the
              workspace adds to it. Alter one stored record and watch what verification finds.
            </p>
          </div>
          <SimulatedTag />
        </div>
        <LiveChain />

        <div className="mt-16 grid gap-10 border-t border-graphite-700 pt-10 md:grid-cols-2">
          <div>
            <h4 className="font-display text-2xl text-ivory-50">What the ledger shows</h4>
            <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-graphite-300">
              <li>A recorded event has not been altered since it was anchored.</li>
              <li>The order in which custody changed hands.</li>
              <li>That a package's history links back to a specific registered batch.</li>
              <li>Who recorded each step. In production, each participant would sign with their own key.</li>
            </ul>
          </div>
          <div>
            <h4 className="font-display text-2xl text-ivory-50">What it cannot show</h4>
            <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-graphite-300">
              <li>That the saffron in the tin is the saffron that was registered.</li>
              <li>That the declared weight or grade was true when it was entered. That needs evidence: lab reports, reviews, inspections.</li>
              <li>Anything about records that were never submitted.</li>
              <li>
                Consensus. This demo chain lives in one browser, with no peers, network or confirmation delay. A real
                deployment would use a permissioned network such as Hyperledger Fabric.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

function Wire({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 64 24" className="mx-auto hidden h-6 w-16 lg:block" aria-hidden>
      <path className={className} d="M2 12 C 20 2, 40 22, 62 12" fill="none" stroke="#e9a23b" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
