import type { ReactNode } from 'react'
import { landingSections, type SectionId } from '../sections'
import { cx } from '../../ui/primitives'

/** The section's question from the narrative, then its answer as the headline. */
export function SectionHead({
  id,
  title,
  children,
  dark,
  className,
}: {
  id: SectionId
  title: ReactNode
  children?: ReactNode
  dark?: boolean
  className?: string
}) {
  const n = landingSections.findIndex((s) => s.id === id)
  const q = landingSections[n]?.question
  return (
    <div className={cx('max-w-3xl', className)}>
      <p className={cx('flex items-baseline gap-3 font-display text-lg italic', dark ? 'text-saffron-400' : 'text-burgundy-700')}>
        <span className="num font-sans text-sm not-italic opacity-60">{String(n + 1).padStart(2, '0')}</span>
        {q}
      </p>
      <h2
        className={cx(
          'mt-3 font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.6rem]',
          dark ? 'text-ivory-50' : 'text-burgundy-900',
        )}
      >
        {title}
      </h2>
      {children && (
        <div className={cx('mt-5 max-w-2xl text-[17px] leading-relaxed', dark ? 'text-graphite-300' : 'text-graphite-700')}>
          {children}
        </div>
      )}
    </div>
  )
}
