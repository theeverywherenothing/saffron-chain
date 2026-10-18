// Illustrated saffron containers, drawn like hand-labelled spice packaging.
// The container shape comes from the package's packaging type.

export type ContainerKind = 'pouch' | 'tin' | 'jar' | 'small-tin'

export function containerFor(packagingType: string): ContainerKind {
  const t = packagingType.toLowerCase()
  if (t.includes('jar')) return 'jar'
  if (t.includes('pouch')) return 'pouch'
  if (t.includes('retail') || t.includes('2 g')) return 'small-tin'
  return 'tin'
}

function Label({ x, y, w, h, grade, grams }: { x: number; y: number; w: number; h: number; grade: string; grams: string }) {
  const cx = x + w / 2
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="2" fill="#fbf7ef" stroke="#5a1220" strokeWidth="1.2" />
      <rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} rx="1" fill="none" stroke="#e9a23b" strokeWidth=".8" />
      {/* three-thread mark */}
      <g fill="none" strokeLinecap="round" strokeWidth="1.6" transform={`translate(${cx - 6} ${y + 7})`}>
        <path d="M6 13 C6 9 5 6 2 2" stroke="#b5161e" />
        <path d="M6 13 C6 9 6 5 6 0.5" stroke="#e9a23b" />
        <path d="M6 13 C6 9 7 6 10 2" stroke="#b5161e" />
      </g>
      <text x={cx} y={y + h * 0.62} textAnchor="middle" fontFamily="Bodoni Moda, serif" fontSize="11" fill="#3d0c17" fontStyle="italic">
        {grade}
      </text>
      <text x={cx} y={y + h - 7} textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="6.5" fill="#5a1220">
        {grams}
      </text>
    </g>
  )
}

export function ContainerArt({
  kind,
  grade,
  grams,
  className,
  muted = false,
}: {
  kind: ContainerKind
  grade: string
  grams: string
  className?: string
  muted?: boolean
}) {
  return (
    <svg viewBox="0 0 100 120" className={className} role="img" aria-label={`${kind} of ${grade} saffron`} style={muted ? { filter: 'grayscale(.85)', opacity: 0.6 } : undefined}>
      {kind === 'pouch' && (
        <g>
          <path d="M22 18 L78 18 L82 104 Q50 112 18 104 Z" fill="#5a1220" />
          <path d="M22 18 L78 18 L79 28 L21 28 Z" fill="#3d0c17" />
          <path d="M26 22 L74 22" stroke="#e9a23b" strokeWidth="1" strokeDasharray="2 2" />
          <path d="M30 32 L32 100" stroke="#74192b" strokeWidth="3" opacity=".6" />
          <Label x={28} y={44} w={44} h={44} grade={grade} grams={grams} />
        </g>
      )}
      {kind === 'tin' && (
        <g>
          <ellipse cx="50" cy="104" rx="34" ry="7" fill="#3d0c17" />
          <rect x="16" y="30" width="68" height="74" fill="#c47f1c" />
          <rect x="16" y="30" width="68" height="74" fill="url(#tin-shade)" />
          <defs>
            <linearGradient id="tin-shade" x1="0" x2="1">
              <stop offset="0" stopColor="#000" stopOpacity=".25" />
              <stop offset=".35" stopColor="#fff" stopOpacity=".25" />
              <stop offset="1" stopColor="#000" stopOpacity=".3" />
            </linearGradient>
          </defs>
          <ellipse cx="50" cy="30" rx="34" ry="7" fill="#e9a23b" stroke="#c47f1c" />
          <rect x="16" y="22" width="68" height="9" fill="#5a1220" />
          <ellipse cx="50" cy="22" rx="34" ry="7" fill="#74192b" />
          <Label x={26} y={46} w={48} h={46} grade={grade} grams={grams} />
        </g>
      )}
      {kind === 'small-tin' && (
        <g>
          <g transform="translate(-14 14)">
            <rect x="34" y="52" width="40" height="44" rx="3" fill="#74192b" />
            <rect x="32" y="46" width="44" height="9" rx="2" fill="#e9a23b" />
          </g>
          <rect x="34" y="52" width="40" height="52" rx="3" fill="#5a1220" />
          <rect x="32" y="44" width="44" height="10" rx="2" fill="#e9a23b" />
          <Label x={38} y={60} w={32} h={38} grade={grade} grams={grams} />
        </g>
      )}
      {kind === 'jar' && (
        <g>
          <rect x="30" y="12" width="40" height="14" rx="2" fill="#5a1220" />
          <path d="M30 14 L70 14" stroke="#e9a23b" strokeWidth="1.2" />
          <path d="M26 28 Q26 24 32 24 L68 24 Q74 24 74 28 L80 44 L80 104 Q80 110 74 110 L26 110 Q20 110 20 104 L20 44 Z" fill="#f8deb0" fillOpacity=".55" stroke="#c47f1c" strokeWidth="1.2" />
          {/* saffron threads visible through the glass */}
          <g stroke="#b5161e" strokeWidth="1.4" strokeLinecap="round" opacity=".8">
            {Array.from({ length: 22 }, (_, i) => {
              const x = 24 + ((i * 37) % 52)
              const y = 76 + ((i * 13) % 28)
              return <path key={i} d={`M${x} ${y} l${(i % 3) * 3 - 3} ${-6 - (i % 4)}`} />
            })}
          </g>
          <Label x={30} y={42} w={40} h={34} grade={grade} grams={grams} />
        </g>
      )}
    </svg>
  )
}
