/** Spice-merchant containers, drawn to match the packaging type recorded on a package. */
export function Container({ type, className }: { type: string; className?: string }) {
  const t = type.toLowerCase()
  if (t.includes('jar')) return <Jar className={className} />
  if (t.includes('pouch')) return <Pouch className={className} />
  return <Tin className={className} small={t.includes('2 g') || t.includes('retail')} />
}

function Threads({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" strokeLinecap="round" strokeWidth="2.2">
      <path d="M0 14 C 0 6, -3 0, -8 -8" stroke="#b5161e" />
      <path d="M0 14 C 0 4, 1 -4, 0 -12" stroke="#e9a23b" />
      <path d="M0 14 C 1 6, 4 0, 9 -7" stroke="#b5161e" />
    </g>
  )
}

function Tin({ className, small }: { className?: string; small?: boolean }) {
  return (
    <svg viewBox="0 0 160 150" className={className} aria-hidden>
      <ellipse cx="80" cy="138" rx="58" ry="7" fill="#2a0810" opacity=".12" />
      <g transform={small ? 'translate(16 22) scale(.8)' : undefined}>
        <rect x="26" y="40" width="108" height="94" rx="6" fill="#5a1220" />
        <rect x="22" y="28" width="116" height="20" rx="5" fill="#c47f1c" />
        <rect x="22" y="28" width="116" height="5" rx="2.5" fill="#f0b860" />
        <rect x="38" y="64" width="84" height="50" rx="3" fill="#fbf7ef" />
        <path d="M44 70 L116 70 M44 108 L116 108" stroke="#c47f1c" strokeWidth="1" />
        <Threads x={80} y={86} s={0.9} />
      </g>
    </svg>
  )
}

function Jar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 150" className={className} aria-hidden>
      <ellipse cx="80" cy="140" rx="54" ry="7" fill="#2a0810" opacity=".12" />
      <rect x="46" y="14" width="68" height="20" rx="4" fill="#3d0c17" />
      <path d="M40 40 Q 40 34 50 34 L110 34 Q 120 34 120 40 L 128 60 L 128 128 Q 128 138 118 138 L 42 138 Q 32 138 32 128 L 32 60 Z" fill="#ece1cc" fillOpacity=".55" stroke="#ddcdb0" strokeWidth="2" />
      {/* threads inside the glass */}
      <g stroke="#b5161e" strokeWidth="2" strokeLinecap="round" opacity=".9">
        <path d="M44 126 l10 -16 M58 128 l4 -20 M70 124 l-6 -14 M84 128 l8 -18 M98 126 l-2 -16 M110 128 l6 -14 M52 112 l12 -8 M90 110 l14 -6 M76 112 l-2 -10" />
      </g>
      <rect x="44" y="64" width="72" height="36" rx="2" fill="#fbf7ef" stroke="#c47f1c" />
      <Threads x={80} y={76} s={0.6} />
    </svg>
  )
}

function Pouch({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 150" className={className} aria-hidden>
      <ellipse cx="80" cy="140" rx="56" ry="7" fill="#2a0810" opacity=".12" />
      <path d="M34 22 L126 22 L130 128 Q 130 138 120 138 L40 138 Q 30 138 30 128 Z" fill="#8a8d96" />
      <path d="M34 22 L126 22 L127 36 L33 36 Z" fill="#b4b6bd" />
      <path d="M40 22 L40 36 M50 22 L50 36 M60 22 L60 36 M70 22 L70 36 M80 22 L80 36 M90 22 L90 36 M100 22 L100 36 M110 22 L110 36 M120 22 L120 36" stroke="#6b6e77" strokeWidth="1" />
      <path d="M46 44 Q 80 50 114 44" stroke="#d6d7db" strokeWidth="1.5" fill="none" opacity=".6" />
      <rect x="44" y="62" width="72" height="54" rx="3" fill="#5a1220" />
      <Threads x={80} y={82} s={0.85} />
      <path d="M52 106 L108 106" stroke="#e9a23b" strokeWidth="1.2" />
    </svg>
  )
}
