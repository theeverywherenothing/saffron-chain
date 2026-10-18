import { useRef } from 'react'
import { gsap, useGSAP } from '../../gsap'
import { cx } from '../../ui/primitives'

/*
  Four paper records that each describe the same saffron — and quietly disagree.
  On scroll, the threads between them fray and the questions that fall into the gaps appear.
*/

const records = [
  {
    kind: 'Harvest note',
    who: 'Kept by the grower',
    tilt: -2.5,
    lines: [
      ['Plot', '7, Lethpora'],
      ['Dried weight', '2.4 kg'],
      ['Grade', 'Mongra'],
    ],
    hand: true,
  },
  {
    kind: 'Collector ledger',
    who: 'One line among hundreds',
    tilt: 1.5,
    lines: [
      ['From', 'Dar, Pampore side'],
      ['Weighed', '2,390 g'],
      ['Grade', 'A-1'],
    ],
  },
  {
    kind: 'Grading sheet',
    who: 'Filed at the processor',
    tilt: -1,
    lines: [
      ['Lot', 'Mixed, Nov wk 1'],
      ['Received', '≈ 2.3 kg'],
      ['Grade', 'Premium?'],
    ],
  },
  {
    kind: 'Trade invoice',
    who: 'What the buyer sees',
    tilt: 2,
    lines: [
      ['Item', 'Kashmiri saffron'],
      ['Qty', '1 kg × 2'],
      ['Grade', 'Super negin'],
    ],
  },
]

const gaps = [
  { q: 'Which plot did this come from?' },
  { q: 'Who assessed the grade, and how?' },
  { q: 'Where did the missing grams go?' },
]

const questions = [
  {
    title: 'Origin claims are hard to check',
    body: 'A label can say “Pampore” without any record linking it to a registered harvest. We want to understand how often buyers can confirm where stock came from.',
  },
  {
    title: 'Documentation changes at every hand',
    body: 'Each participant keeps their own paper or spreadsheet, with their own grade names and units. Nothing ties one record to the next.',
  },
  {
    title: 'Intermediaries cannot see each other',
    body: 'A processor rarely sees what a grower declared; a retailer rarely sees the grading. Discrepancies surface late, if at all.',
  },
  {
    title: 'Sellers and buyers struggle to meet',
    body: 'Growers and small sellers depend on a few traders to reach buyers. Buyers who want documented stock have no shared place to find it.',
  },
]

function Paper({ r, i }: { r: (typeof records)[number]; i: number }) {
  return (
    <figure
      className={cx(
        'problem-doc relative w-full max-w-[15rem] bg-ivory-50 px-5 pb-5 pt-4 shadow-[0_1px_0_rgba(90,18,32,.08),0_14px_30px_-18px_rgba(42,8,16,.45)] ring-1 ring-ivory-300',
        i === 1 && 'bg-[linear-gradient(transparent_27px,rgba(90,18,32,.08)_28px)] bg-[length:100%_28px]',
      )}
      style={{ transform: `rotate(${r.tilt}deg)` }}
    >
      <figcaption className="mb-3 flex items-baseline justify-between gap-2 border-b border-burgundy-800/15 pb-2">
        <span className="font-display text-lg text-burgundy-900">{r.kind}</span>
      </figcaption>
      <dl className="grid gap-1.5 text-sm">
        {r.lines.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt className="text-graphite-600">{k}</dt>
            <dd className={cx('text-right text-graphite-900', r.hand && 'font-display italic', k === 'Grade' && 'problem-grade')}>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-graphite-600">{r.who}</p>
    </figure>
  )
}

function Gap({ g, i }: { g: (typeof gaps)[number]; i: number }) {
  return (
    <div className={`problem-gap problem-gap-${i} relative flex flex-col items-center justify-center lg:min-h-0 lg:w-full`}>
      {/* the thread between two records: two halves that pull apart */}
      <svg viewBox="0 0 120 24" className="hidden h-6 w-full lg:block" aria-hidden preserveAspectRatio="none">
        <path className="thread-l" d="M0 12 C 20 6, 40 18, 60 12" fill="none" stroke="#b5161e" strokeWidth="2" strokeLinecap="round" />
        <path className="thread-r" d="M120 12 C 100 18, 80 6, 60 12" fill="none" stroke="#b5161e" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <div className="problem-q w-52 py-6 text-center lg:contents">
        <span className="mx-auto mb-1 flex size-8 items-center justify-center rounded-full border border-stigma-500/40 bg-ivory-100 font-display text-lg text-stigma-500 lg:absolute lg:left-1/2 lg:top-1/2 lg:m-0 lg:-translate-x-1/2 lg:-translate-y-1/2">
          ?
        </span>
        <span className="block text-[13px] leading-snug text-burgundy-900 lg:absolute lg:left-1/2 lg:top-[calc(50%+7.5rem)] lg:w-40 lg:-translate-x-1/2">
          {g.q}
        </span>
      </div>
    </div>
  )
}

export default function Problem() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.set('.problem-q > span', { opacity: 0, scale: 0.85 })
        const tl = gsap.timeline({
          scrollTrigger: { trigger: '.problem-row', start: 'top 75%', end: 'center 40%', scrub: 0.6 },
        })
        tl.to('.thread-l', { drawSVG: '0% 38%', ease: 'power1.in' }, 0)
          .to('.thread-r', { drawSVG: '0% 38%', ease: 'power1.in' }, 0)
          .to('.problem-doc', { y: (i: number) => [6, -10, 12, -6][i] ?? 0, rotation: (i: number) => records[i].tilt * 1.8 }, 0)
          .to('.problem-grade', { color: '#b5161e' }, 0.3)
          .to('.problem-q > span', { opacity: 1, scale: 1, stagger: 0.08, ease: 'back.out(1.6)' }, 0.35)
      })
    },
    { scope: root },
  )

  return (
    <section id="problem" ref={root} className="khatamband-ink relative bg-ivory-100 py-28 text-graphite-900">
      <div className="mx-auto max-w-[1400px] px-5">
        <div className="max-w-3xl">
          <h2 className="font-display text-[clamp(2.2rem,4vw,3.6rem)] font-medium leading-[1.05] tracking-[-0.01em] text-burgundy-900">
            One harvest, four records, and none of them agree.
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-graphite-700">
            By the time saffron reaches a buyer it has usually passed through several hands. Each keeps its own paper, and the story
            thins out between them.
          </p>
        </div>

        <div className="problem-row mt-16 flex lg:pb-16 flex-col items-center lg:grid lg:grid-cols-[1fr_minmax(5rem,9rem)_1fr_minmax(5rem,9rem)_1fr_minmax(5rem,9rem)_1fr] lg:items-center">
          {records.map((r, i) => (
            <div key={r.kind} className="contents">
              <div className="flex justify-center">
                <Paper r={r} i={i} />
              </div>
              {i < gaps.length && <Gap g={gaps[i]} i={i} />}
            </div>
          ))}
        </div>

        <div className="mt-28 grid gap-x-12 gap-y-10 border-t border-burgundy-800/15 pt-12 md:grid-cols-2 lg:grid-cols-4">
          {questions.map((q) => (
            <div key={q.title}>
              <h3 className="font-display text-xl text-burgundy-900">{q.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-graphite-700">{q.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-10 max-w-2xl text-sm text-graphite-600">
          These are the questions this project sets out to investigate with growers and traders. They are not measured findings, and the
          records above are illustrations.
        </p>
      </div>
    </section>
  )
}
