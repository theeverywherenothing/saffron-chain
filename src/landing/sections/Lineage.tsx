import { useRef, useState } from 'react'
import { gsap, useGSAP } from '../../gsap'
import { useData, useDemo } from '../../store/store'
import { DEMO_BATCH, DEMO_PACKAGES, demoProgress } from '../../domain/seed'
import { bizName } from '../../domain/ops'
import { grams } from '../../domain/selectors'
import { SectionHead } from '../parts-b/SectionHead'
import { LineageTree } from '../parts-b/LineageTree'
import { PhoneVerify } from '../parts-b/PhoneVerify'
import { Button, DemoTag, cx } from '../../ui/primitives'

const trees = ['SC-2025-014', 'SC-2025-021', 'SC-2025-033'] as const

export default function Lineage() {
  const data = useData()
  const root = useRef<HTMLElement>(null)
  const live = demoProgress(data) >= 6
  const [treeId, setTreeId] = useState<string>('SC-2025-014')
  const [picked, setPicked] = useState<string | undefined>()
  const qrId = picked && data.packages[picked] ? picked : live ? DEMO_PACKAGES[0] : 'PKG-2025-014-B1'

  const runToSplit = () => {
    for (let i = 0; i < 10; i++) {
      const s = useDemo.getState()
      if (demoProgress(s.data) >= 6) break
      if (!s.runDemoStep().ok) break
    }
  }

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: { trigger: '.split-stage', start: 'top top+=56', end: '+=1500', pin: true, scrub: 0.6 },
        })
        tl.from('.split-parent', { autoAlpha: 0, y: -20, duration: 0.5 })
        tl.to('.split-seam', { autoAlpha: 1, duration: 0.3 })
        tl.addLabel('apart')
        tl.to('.split-left', { x: -150, y: 220, duration: 1.2 }, 'apart')
        tl.to('.split-right', { x: 150, y: 220, duration: 1.2 }, 'apart')
        tl.to('.split-seam', { autoAlpha: 0, duration: 0.2 }, 'apart')
        tl.to('.split-parent-fill', { fillOpacity: 0, duration: 0.6 }, 'apart')
        tl.from('.split-parent-after', { autoAlpha: 0, duration: 0.4 }, 'apart+=0.6')
        tl.fromTo('.split-thread', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.9, ease: 'none' }, 'apart+=0.3')
        tl.from('.split-child-label', { autoAlpha: 0, y: 10, stagger: 0.15, duration: 0.4 }, 'apart+=0.9')
        tl.from('.split-eq', { autoAlpha: 0, y: 8, stagger: 0.15, duration: 0.3 })
        tl.to({}, { duration: 0.5 })
      })
      mm.add('(max-width: 1023px), (prefers-reduced-motion: reduce)', () => {
        gsap.set('.split-left', { x: -150, y: 220 })
        gsap.set('.split-right', { x: 150, y: 220 })
        gsap.set('.split-parent-fill', { fillOpacity: 0 })
      })
    },
    { scope: root },
  )

  const pkgs = DEMO_PACKAGES.map((id) => data.packages[id])

  return (
    <section ref={root} id="lineage" className="khatamband-ink bg-ivory-100 text-graphite-900">
      <div className="mx-auto max-w-[1400px] px-5 pb-6 pt-28 sm:px-8">
        <SectionHead id="lineage" title="One batch, many packages, one history.">
          When a processor splits a batch, each package gets its own ID and a pointer to the record it came from. The
          quantities must add up, and a package's history includes everything that happened to its parent.
        </SectionHead>
      </div>

      <div className="split-stage mx-auto grid max-w-[1400px] items-center gap-8 px-5 sm:px-8 lg:h-[calc(100vh-56px)] lg:grid-cols-[1.4fr_1fr]">
        <svg viewBox="80 0 740 480" className="w-full" role="img" aria-label="SC-DEMO-001, 1,000 g, splits into two 500 g packages, PKG-DEMO-001-A and PKG-DEMO-001-B">
          <g className="split-parent">
            <rect x="250" y="40" width="400" height="64" rx="6" fill="none" stroke="#5a1220" strokeWidth="1.5" strokeDasharray="5 4" />
            <rect className="split-parent-fill" x="250" y="40" width="400" height="64" rx="6" fill="#5a1220" />
            <text x="450" y="24" textAnchor="middle" className="fill-burgundy-900 font-mono text-[14px]">{DEMO_BATCH}</text>
          </g>
          <path className="split-thread" d="M450 104 C 450 190, 199 180, 199 264" fill="none" stroke="#b5161e" strokeWidth="2.5" />
          <path className="split-thread" d="M450 104 C 450 190, 701 180, 701 264" fill="none" stroke="#b5161e" strokeWidth="2.5" />
          <rect className="split-left" x="250" y="44" width="198" height="56" rx="5" fill="#e9a23b" />
          <rect className="split-right" x="452" y="44" width="198" height="56" rx="5" fill="#e9a23b" />
          <text className="split-parent-qty fill-burgundy-950 font-display text-[26px]" x="450" y="81" textAnchor="middle" pointerEvents="none">
            1,000 g
          </text>
          <text className="split-parent-after fill-graphite-600 text-[14px]" x="662" y="70">now 0 g:</text>
          <text className="split-parent-after fill-graphite-600 text-[14px]" x="662" y="90">split, not lost</text>
          <line className="split-seam" x1="450" y1="34" x2="450" y2="110" stroke="#b5161e" strokeWidth="2" strokeDasharray="4 3" opacity="0" />
          {pkgs.map((p, n) => {
            const id = DEMO_PACKAGES[n]
            const x = n === 0 ? 199 : 701
            return (
              <g key={id} className="split-child-label">
                <text x={x} y="356" textAnchor="middle" className="fill-burgundy-900 font-mono text-[14px]">{id}</text>
                <text x={x} y="384" textAnchor="middle" className="fill-graphite-900 font-display text-[22px]">
                  500 g{p && p.grams !== 500 ? ` (${grams(p.grams)} left)` : ''}
                </text>
                <text x={x} y="406" textAnchor="middle" className="fill-graphite-600 text-[13px]">
                  {p ? `held by ${bizName(data, p.custodianId)}` : 'parent: SC-DEMO-001'}
                </text>
              </g>
            )
          })}
          <text x="450" y="462" textAnchor="middle" className="font-display text-[26px]">
            <tspan className="split-eq fill-burgundy-900">1,000 g</tspan>
            <tspan dx="10" className="split-eq fill-stigma-500">=</tspan>
            <tspan dx="10" className="split-eq fill-burgundy-900">500 g + 500 g</tspan>
          </text>
        </svg>

        <div className="space-y-5">
          {live ? (
            <>
              <p className="flex items-center gap-2 text-sm text-leaf-600">
                <span className="size-2 rotate-45 bg-leaf-500" /> Live record from your simulation
              </p>
              <p className="text-[17px] leading-relaxed text-graphite-700">
                {DEMO_BATCH} has been split. Each package now moves, sells and is verified on its own, but both share the
                same root and the same events up to the split.
              </p>
              <ul className="divide-y divide-ivory-300 rounded-lg border border-ivory-300 bg-ivory-50">
                {pkgs.map((p, n) =>
                  p ? (
                    <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                      <button className="font-mono text-burgundy-800 underline decoration-dotted underline-offset-2" onClick={() => setPicked(DEMO_PACKAGES[n])}>
                        {p.id}
                      </button>
                      <span className="text-graphite-700">{grams(p.grams)}, {bizName(data, p.custodianId)}</span>
                    </li>
                  ) : null,
                )}
              </ul>
            </>
          ) : (
            <>
              <p className="flex items-center gap-2">
                <DemoTag>Illustration</DemoTag>
                <span className="text-sm text-graphite-600">Your simulation hasn't reached the split yet.</span>
              </p>
              <p className="text-[17px] leading-relaxed text-graphite-700">
                Run the walkthrough to here and the diagram labels switch to the live packages, with their real custodians
                and remaining stock.
              </p>
              <Button onClick={runToSplit}>Run the demo up to the split</Button>
            </>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8">
        <div className="grid gap-14 xl:grid-cols-[1.3fr_1fr]">
          <div>
            <h3 className="font-display text-3xl text-burgundy-900 sm:text-4xl">Packages can split again.</h3>
            <p className="mt-2 max-w-xl text-graphite-700">
              A retailer re-packing a 600 g pouch into tins creates grandchildren that still trace to the harvest. Select a
              package to see the record its QR code opens.
            </p>
            <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Source batch">
              {[...(live ? [DEMO_BATCH] : []), ...trees].map((t) => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={treeId === t}
                  onClick={() => setTreeId(t)}
                  className={cx(
                    'rounded-md px-3 py-1.5 font-mono text-xs',
                    treeId === t ? 'bg-burgundy-800 text-ivory-50' : 'bg-ivory-200 text-burgundy-900 hover:bg-ivory-300',
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="mt-6 overflow-x-auto rounded-lg border border-ivory-300 bg-ivory-50/60 p-5">
              <LineageTree data={data} rootId={treeId} selected={qrId} onSelect={setPicked} />
            </div>
            <p className="mt-3 text-sm text-graphite-600">
              Grandchildren keep both pointers: their parent package and the root batch. Merging stock from several
              batches is not supported in this demo, so every tree has exactly one root.
            </p>
          </div>
          <div>
            <h3 className="font-display text-3xl text-burgundy-900 sm:text-4xl">What the customer sees.</h3>
            <p className="mt-2 mb-8 max-w-md text-graphite-700">
              The QR code on the pack links to its public record. It needs no login and leaves out prices and private
              details.
            </p>
            <PhoneVerify data={data} id={qrId} />
          </div>
        </div>
      </div>
    </section>
  )
}
