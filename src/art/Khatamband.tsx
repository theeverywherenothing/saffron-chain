/**
 * A khatamband tile — the interlocking geometric panel of a Kashmiri wooden ceiling.
 * Used as the visual form of a ledger block. `broken` draws the lattice cracked.
 */
export function KhatambandTile({
  className,
  stroke = '#e9a23b',
  broken = false,
}: {
  className?: string
  stroke?: string
  broken?: boolean
}) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <g fill="none" stroke={stroke} strokeWidth="1.4" strokeLinejoin="round">
        <rect x="3" y="3" width="94" height="94" rx="2" />
        <path d="M50 8 L92 50 L50 92 L8 50 Z" />
        <path d="M50 26 L74 50 L50 74 L26 50 Z" />
        <path d="M3 3 L26 26 M97 3 L74 26 M3 97 L26 74 M97 97 L74 74" />
        <path d="M50 8 L50 26 M92 50 L74 50 M50 92 L50 74 M8 50 L26 50" opacity=".6" />
        <circle cx="50" cy="50" r="6" />
      </g>
      {broken && (
        <path
          d="M58 2 L52 22 L61 36 L46 52 L56 66 L44 82 L50 98"
          fill="none"
          stroke="#d4323a"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}
