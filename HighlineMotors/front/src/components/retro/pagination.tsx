import { cn } from '@/lib/utils'

function pageList(page: number, pages: number): (number | 'gap')[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1)
  const set = new Set([1, 2, 3, page - 1, page, page + 1, pages])
  const sorted = [...set].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b)
  const out: (number | 'gap')[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('gap')
    out.push(p)
  })
  return out
}

export function Pagination({ page, pages, onPage }: { page: number; pages: number; onPage: (page: number) => void }) {
  if (pages <= 1) return null
  const base = 'px-1.5 py-1 font-mono text-[11px] tracking-[0.1em] uppercase text-ink-soft hover:text-ink disabled:cursor-not-allowed disabled:opacity-40'
  return (
    <nav aria-label="Pagination" className="flex items-center gap-1">
      <button type="button" className={cn(base, 'mr-3')} disabled={page <= 1} onClick={() => onPage(page - 1)}>
        &lt; Prev
      </button>
      {pageList(page, pages).map((p, i) =>
        p === 'gap' ? (
          <span key={`gap-${i}`} className="px-1 font-mono text-[11px] text-mist">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            className={cn(base, p === page && 'font-semibold text-ink')}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onPage(p)}
          >
            {p === page ? `[${p}]` : p}
          </button>
        ),
      )}
      <button type="button" className={cn(base, 'ml-3')} disabled={page >= pages} onClick={() => onPage(page + 1)}>
        Next &gt;
      </button>
    </nav>
  )
}
