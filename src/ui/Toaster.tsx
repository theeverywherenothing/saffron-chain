import { useDemo } from '../store/store'
import { cx } from './primitives'

export function Toaster() {
  const toasts = useDemo((s) => s.toasts)
  const dismiss = useDemo((s) => s.dismissToast)
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(92vw,380px)] flex-col gap-2" aria-live="polite">
      {toasts.map((t) => (
        <button
          key={t.id}
          onClick={() => dismiss(t.id)}
          className={cx(
            'pointer-events-auto flex items-start gap-3 rounded-lg px-4 py-3 text-left text-sm shadow-lg ring-1',
            t.tone === 'ok' && 'bg-ivory-50 text-graphite-900 ring-graphite-200',
            t.tone === 'error' && 'bg-burgundy-900 text-ivory-50 ring-stigma-500/40',
            t.tone === 'ledger' && 'bg-graphite-900 text-saffron-200 ring-saffron-500/30',
            t.tone === 'warn' && 'bg-saffron-100 text-burgundy-900 ring-saffron-500/50',
          )}
        >
          <span
            aria-hidden
            className={cx(
              'mt-1.5 size-2 shrink-0 rotate-45',
              t.tone === 'ok' && 'bg-leaf-500',
              t.tone === 'error' && 'bg-stigma-400',
              t.tone === 'ledger' && 'bg-saffron-500',
              t.tone === 'warn' && 'bg-stigma-500',
            )}
          />
          <span>{t.text}</span>
        </button>
      ))}
    </div>
  )
}
