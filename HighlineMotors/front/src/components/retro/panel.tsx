import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function Panel({
  title,
  heading,
  meta,
  action,
  className,
  bodyClassName,
  children,
}: {
  /** Strip-style uppercase header (dashboard look). */
  title?: string
  /** Large pixel heading inside the body (detail-page look). */
  heading?: ReactNode
  meta?: ReactNode
  action?: ReactNode
  className?: string
  bodyClassName?: string
  children: ReactNode
}) {
  return (
    <section className={cn('flex flex-col bg-paper text-ink-soft shadow-pixel', className)}>
      {title && (
        <header className="flex items-center justify-between gap-3 border-b-2 border-ink/80 bg-strip px-4 py-2">
          <h2 className="font-pixel text-[15px] tracking-[0.06em] text-ink uppercase">{title}</h2>
          {action ?? (
            <span aria-hidden className="flex gap-1.5">
              <span className="size-1.5 bg-ink" />
              <span className="size-1.5 bg-ink" />
            </span>
          )}
        </header>
      )}
      <div className={cn('flex-1 p-4', bodyClassName)}>
        {heading && (
          <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
            <h2 className="font-pixel text-2xl leading-tight text-ink">{heading}</h2>
            {meta && <div className="label-caps pt-2 text-[10px] text-mist">{meta}</div>}
            {!title && action}
          </div>
        )}
        {children}
      </div>
    </section>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="label-caps text-[10px] text-mist">{label}</div>
      <div className="mt-1 font-mono text-sm text-ink-soft">{children}</div>
    </div>
  )
}
