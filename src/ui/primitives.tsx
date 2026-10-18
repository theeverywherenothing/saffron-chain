import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import QRCode from 'qrcode'
import type { BatchStatus, EvidenceLevel, ListingStatus, PackageStatus, TransferStatus, OrderStatus, EnquiryStatus, Verification } from '../domain/types'
import { shortHash } from '../domain/ledger'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

type Variant = 'primary' | 'gold' | 'secondary' | 'ghost' | 'danger'

const variants: Record<Variant, string> = {
  primary: 'bg-burgundy-800 text-ivory-50 hover:bg-burgundy-700 disabled:bg-burgundy-800/40',
  gold: 'bg-saffron-500 text-burgundy-950 hover:bg-saffron-400 disabled:bg-saffron-500/40',
  secondary: 'border border-current/25 hover:border-current/60 hover:bg-current/5 disabled:opacity-40',
  ghost: 'hover:bg-current/8 disabled:opacity-40',
  danger: 'bg-stigma-500 text-ivory-50 hover:bg-stigma-600 disabled:opacity-40',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <button
      {...rest}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors disabled:cursor-not-allowed',
        size === 'sm' && 'h-8 px-3 text-sm',
        size === 'md' && 'h-10 px-4 text-sm',
        size === 'lg' && 'h-12 px-6 text-base',
        variants[variant],
        className,
      )}
    />
  )
}

/** Every demo record carries this so nobody mistakes it for real trade data. */
export function DemoTag({ className, children = 'Demo data' }: { className?: string; children?: ReactNode }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full border border-dashed border-saffron-600/60 px-2 py-0.5 text-[11px] font-medium text-saffron-600',
        className,
      )}
    >
      {children}
    </span>
  )
}

export function SimulatedTag({ className }: { className?: string }) {
  return <DemoTag className={className}>Simulated</DemoTag>
}

const tone = {
  neutral: 'bg-graphite-200/60 text-graphite-800',
  gold: 'bg-saffron-100 text-saffron-600 ring-1 ring-saffron-500/30',
  green: 'bg-leaf-100 text-leaf-600',
  red: 'bg-burgundy-100 text-stigma-600',
  wine: 'bg-burgundy-800 text-ivory-50',
  blue: 'bg-crocus-300/30 text-crocus-700',
} as const

export function Pill({ children, t = 'neutral', className }: { children: ReactNode; t?: keyof typeof tone; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium', tone[t], className)}>
      {children}
    </span>
  )
}

type AnyStatus = BatchStatus | PackageStatus | TransferStatus | ListingStatus | OrderStatus | EnquiryStatus | Verification

const statusTone: Record<AnyStatus, keyof typeof tone> = {
  'pending-review': 'gold',
  approved: 'green',
  rejected: 'red',
  'in-transit': 'blue',
  processed: 'green',
  split: 'neutral',
  'in-stock': 'green',
  listed: 'wine',
  'sold-out': 'neutral',
  pending: 'gold',
  confirmed: 'green',
  cancelled: 'neutral',
  active: 'green',
  paused: 'neutral',
  dispatched: 'blue',
  delivered: 'green',
  open: 'gold',
  quoted: 'blue',
  closed: 'neutral',
  verified: 'green',
  suspended: 'red',
}

const statusText: Partial<Record<AnyStatus, string>> = {
  'pending-review': 'Pending review',
  'in-transit': 'In transit',
  'in-stock': 'In stock',
  'sold-out': 'Sold out',
}

export function StatusPill({ status }: { status: AnyStatus }) {
  const text = statusText[status] ?? status.charAt(0).toUpperCase() + status.slice(1)
  return <Pill t={statusTone[status]}>{text}</Pill>
}

/** Declared vs reviewed vs lab-verified must always be visually distinct. */
export function EvidenceBadge({ level, grade }: { level: EvidenceLevel; grade?: string }) {
  const map = {
    declared: { t: 'neutral' as const, text: 'Declared, unverified' },
    reviewed: { t: 'blue' as const, text: 'Reviewed' },
    'lab-verified': { t: 'green' as const, text: 'Lab verified' },
  }
  const m = map[level]
  return (
    <Pill t={m.t}>
      {grade && <strong className="font-semibold">{grade}</strong>}
      {grade && <span aria-hidden>/</span>}
      {m.text}
    </Pill>
  )
}

export function IdChip({ id, link = true, className }: { id: string; link?: boolean; className?: string }) {
  const cls = cx('font-mono text-[12px] tracking-tight', className)
  if (!link || !(id.startsWith('SC-') || id.startsWith('PKG-'))) return <span className={cls}>{id}</span>
  return (
    <Link to={`/verify/${id}`} className={cx(cls, 'underline decoration-dotted underline-offset-2 hover:decoration-solid')}>
      {id}
    </Link>
  )
}

export function Hash({ value, n = 8, className }: { value: string; n?: number; className?: string }) {
  return (
    <span className={cx('font-mono text-[12px]', className)} title={value}>
      {shortHash(value, n)}
    </span>
  )
}

export function verifyUrl(id: string) {
  const { origin, pathname } = window.location
  return `${origin}${pathname}#/verify/${id}`
}

export function Qr({ id, size = 132, dark = '#2a0810', light = '#fbf7ef', className }: { id: string; size?: number; dark?: string; light?: string; className?: string }) {
  const [svg, setSvg] = useState('')
  useEffect(() => {
    QRCode.toString(verifyUrl(id), { type: 'svg', margin: 1, color: { dark, light }, errorCorrectionLevel: 'M' }).then(setSvg)
  }, [id, dark, light])
  return (
    <div
      className={className}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`QR code linking to the verification page for ${id}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-medium text-graphite-800">{label}</span>
      {children}
      {hint && <span className="text-xs text-graphite-600">{hint}</span>}
    </label>
  )
}

export const inputCls =
  'h-10 rounded-md border border-graphite-300 bg-ivory-50 px-3 text-sm text-graphite-900 outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-500/30'

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-graphite-300 px-6 py-10 text-center">
      <p className="font-medium text-graphite-800">{title}</p>
      {children && <div className="mt-1 text-sm text-graphite-600">{children}</div>}
    </div>
  )
}
