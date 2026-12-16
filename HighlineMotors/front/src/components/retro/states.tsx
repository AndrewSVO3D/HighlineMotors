import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function SkeletonLines({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn('space-y-3', className)} aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex animate-pulse items-center gap-3">
          <div className="h-3 w-12 bg-strip" />
          <div className="h-3 flex-1 bg-strip/70" style={{ maxWidth: `${85 - ((i * 13) % 35)}%` }} />
        </div>
      ))}
    </div>
  )
}

export function SkeletonBlock({ className }: { className?: string }) {
  return <div className={cn('animate-pulse bg-paper/10', className)} aria-hidden />
}

export function ErrorNotice({ message, onRetry, className }: { message: string; onRetry?: () => void; className?: string }) {
  return (
    <div role="alert" className={cn('flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-rose-soft px-4 py-3 text-ink shadow-pixel', className)}>
      <div>
        <div className="label-caps text-[10px]">[!] Couldn't load this</div>
        <p className="mt-1 font-mono text-sm">{message}</p>
      </div>
      {onRetry && (
        <Button variant="paper" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

export function EmptyNotice({ title, children, className }: { title: string; children?: ReactNode; className?: string }) {
  return (
    <div className={cn('px-4 py-8 text-center', className)}>
      <p className="font-pixel text-lg text-ink">{title}</p>
      {children && <div className="mt-1 font-mono text-xs text-mist">{children}</div>}
    </div>
  )
}

export function InfoBar({ children }: { children: ReactNode }) {
  return (
    <div className="mt-6 border-2 border-night-line bg-night-2/60 px-4 py-2.5 font-mono text-xs tracking-wide text-slate-400">
      <span className="text-slate-300">[i]</span> {children}
    </div>
  )
}
