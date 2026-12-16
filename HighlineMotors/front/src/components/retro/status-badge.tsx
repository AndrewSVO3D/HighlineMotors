import { cn } from '@/lib/utils'

const TONES: Record<string, string> = {
  Available: 'bg-sage-soft',
  Reserved: 'bg-gold',
  Sold: 'bg-strip',
  Scheduled: 'bg-sky-soft',
  Completed: 'bg-sage-soft',
  Cancelled: 'bg-rose-soft',
  Active: 'bg-sage-soft',
  Inactive: 'bg-strip',
  New: 'bg-gold-soft',
  Contacted: 'bg-gold',
  Negotiating: 'bg-sky',
  Won: 'bg-sage',
  Lost: 'bg-rose-soft',
  Pending: 'bg-gold-soft',
  'In service': 'bg-sky-soft',
  'No show': 'bg-rose-soft',
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex min-w-[84px] items-center justify-center px-2 py-1 font-mono text-[10px] font-medium tracking-[0.1em] text-ink uppercase',
        TONES[status] ?? 'bg-strip',
        className,
      )}
    >
      {status}
    </span>
  )
}
