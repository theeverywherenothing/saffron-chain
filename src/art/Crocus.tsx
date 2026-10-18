import { forwardRef } from 'react'

/**
 * Crocus sativus, drawn for animation. Classes to target:
 *   .crocus-leaf, .crocus-petal (back/front), .crocus-stamen, .crocus-stigma (3 red threads, stroked paths)
 * The stigma tips sit at roughly (150,92), (200,70), (252,94) in the 400×520 viewBox.
 */
export const Crocus = forwardRef<SVGSVGElement, { className?: string; title?: string }>(function Crocus(
  { className, title = 'A saffron crocus with three red stigmas' },
  ref,
) {
  return (
    <svg ref={ref} viewBox="0 0 400 520" className={className} role="img" aria-label={title}>
      <defs>
        <linearGradient id="cr-petal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b39bd1" />
          <stop offset="0.55" stopColor="#7d5aa6" />
          <stop offset="1" stopColor="#4f3470" />
        </linearGradient>
        <linearGradient id="cr-petal-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9a7fc0" />
          <stop offset="1" stopColor="#3d2858" />
        </linearGradient>
        <linearGradient id="cr-stigma" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#e9a23b" />
          <stop offset="0.25" stopColor="#d4323a" />
          <stop offset="1" stopColor="#94111a" />
        </linearGradient>
      </defs>

      {/* leaves */}
      <g fill="none" stroke="#4f8456" strokeLinecap="round">
        <path className="crocus-leaf" d="M196 515 C 186 420, 150 330, 104 250" strokeWidth="5" />
        <path className="crocus-leaf" d="M204 515 C 214 420, 252 330, 300 256" strokeWidth="5" />
        <path className="crocus-leaf" d="M199 515 C 196 440, 176 380, 160 330" strokeWidth="4" opacity=".8" />
        <path className="crocus-leaf" d="M201 515 C 206 450, 226 390, 246 344" strokeWidth="4" opacity=".8" />
      </g>
      {/* stem / perianth tube */}
      <path className="crocus-leaf" d="M200 515 L200 330" stroke="#e8e0c9" strokeWidth="9" strokeLinecap="round" />

      {/* back tepals */}
      <g className="crocus-bloom" style={{ transformOrigin: '200px 330px' }}>
        <path className="crocus-petal crocus-petal-back" d="M200 330 C 150 300, 118 220, 140 150 C 170 168, 196 240, 200 330 Z" fill="url(#cr-petal-back)" />
        <path className="crocus-petal crocus-petal-back" d="M200 330 C 250 300, 282 220, 260 150 C 230 168, 204 240, 200 330 Z" fill="url(#cr-petal-back)" />
        <path className="crocus-petal crocus-petal-back" d="M200 330 C 186 270, 180 190, 200 128 C 220 190, 214 270, 200 330 Z" fill="url(#cr-petal-back)" />

        {/* stamens */}
        <g stroke="#c47f1c" strokeWidth="3" strokeLinecap="round">
          <path className="crocus-stamen" d="M197 318 L182 214" />
          <path className="crocus-stamen" d="M203 318 L220 216" />
          <path className="crocus-stamen" d="M200 318 L200 206" />
        </g>
        <g fill="#e9a23b">
          <ellipse className="crocus-stamen" cx="181" cy="206" rx="4" ry="12" transform="rotate(-8 181 206)" />
          <ellipse className="crocus-stamen" cx="221" cy="208" rx="4" ry="12" transform="rotate(8 221 208)" />
          <ellipse className="crocus-stamen" cx="200" cy="198" rx="4" ry="12" />
        </g>

        {/* the three stigmas — the saffron */}
        <g fill="none" stroke="url(#cr-stigma)" strokeLinecap="round">
          <path className="crocus-stigma" data-tip="150,92" d="M200 322 C 196 250, 176 170, 150 92" strokeWidth="5" />
          <path className="crocus-stigma" data-tip="200,70" d="M200 322 C 202 240, 198 150, 200 70" strokeWidth="5" />
          <path className="crocus-stigma" data-tip="252,94" d="M200 322 C 206 250, 226 170, 252 94" strokeWidth="5" />
        </g>
        <g fill="#b5161e">
          <path className="crocus-stigma-tip" d="M143 96 C 144 84, 156 80, 158 90 Z" />
          <path className="crocus-stigma-tip" d="M193 72 C 196 60, 206 60, 207 72 Z" />
          <path className="crocus-stigma-tip" d="M245 90 C 248 80, 260 84, 259 96 Z" />
        </g>

        {/* front tepals */}
        <path className="crocus-petal crocus-petal-front" d="M200 332 C 140 318, 86 250, 92 178 C 140 196, 186 262, 200 332 Z" fill="url(#cr-petal)" />
        <path className="crocus-petal crocus-petal-front" d="M200 332 C 260 318, 314 250, 308 178 C 260 196, 214 262, 200 332 Z" fill="url(#cr-petal)" />
        <path className="crocus-petal crocus-petal-front" d="M200 334 C 170 300, 162 236, 176 196 C 196 230, 204 290, 200 334 Z" fill="url(#cr-petal)" opacity=".85" />
        {/* tepal veins */}
        <g fill="none" stroke="#4f3470" strokeOpacity=".35" strokeWidth="1.2">
          <path className="crocus-petal" d="M196 326 C 160 300, 118 250, 104 196" />
          <path className="crocus-petal" d="M204 326 C 240 300, 282 250, 296 196" />
        </g>
      </g>
    </svg>
  )
})

/** Three-thread brand mark. */
export function ThreadMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <g fill="none" strokeLinecap="round" strokeWidth="2.4">
        <path d="M16 29 C16 21 14 14 9 6" stroke="#b5161e" />
        <path d="M16 29 C16 20 16.5 12 16 3" stroke="#e9a23b" />
        <path d="M16 29 C16.5 21 19 14 23.5 6.5" stroke="#b5161e" />
      </g>
    </svg>
  )
}

export function Wordmark({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ''}`}>
      <ThreadMark className="size-7" />
      <span className={`font-display text-xl font-medium tracking-tight ${tone === 'light' ? 'text-ivory-50' : 'text-burgundy-900'}`}>
        SaffronChain
      </span>
    </span>
  )
}
