import type { ReactNode } from 'react'

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-screen text-2xl leading-tight tracking-[0.16em] text-white uppercase sm:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-2 font-mono text-[13px] tracking-wide text-slate-400">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  )
}
