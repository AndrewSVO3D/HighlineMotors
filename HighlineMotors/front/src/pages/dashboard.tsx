import { Link } from 'react-router-dom'
import { IconTile, type PixelIconName } from '@/components/pixel/icons'
import { PageHeader } from '@/components/retro/page-header'
import { Panel } from '@/components/retro/panel'
import { EmptyNotice, ErrorNotice, SkeletonLines } from '@/components/retro/states'
import { buttonVariants } from '@/components/ui/button'
import { shortDate, time24 } from '@/lib/format'
import type { Dashboard } from '@/lib/types'
import { useApi } from '@/lib/use-api'
import { cn } from '@/lib/utils'

function StatCard({
  label,
  value,
  note,
  icon,
  tone,
  to,
}: {
  label: string
  value: number | null
  note: string
  icon: PixelIconName
  tone: string
  to: string
}) {
  return (
    <Link to={to} className="group block bg-paper p-4 text-ink-soft shadow-pixel transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
      <div className="flex items-start justify-between gap-3">
        <div className="label-caps text-[10px] text-mist">{label}</div>
        <IconTile name={icon} className={tone} />
      </div>
      <div className="mt-1 font-screen text-4xl leading-none text-ink">
        {value === null ? <span className="inline-block h-8 w-14 animate-pulse bg-strip align-middle" /> : value}
      </div>
      <div className="mt-4 font-mono text-[11px] text-mist">{note}</div>
    </Link>
  )
}

const BULLET_TONES = ['bg-paper-3', 'bg-paper-3', 'bg-gold', 'bg-paper-3']

export default function DashboardPage() {
  const { data, error, loading, reload } = useApi<Dashboard>('/dashboard')
  const s = data?.stats
  const lot = data?.lot
  const target = data?.target
  const readyPct = lot && lot.total ? ((lot.available / lot.total) * 100).toFixed(1) : null
  const targetPct = target ? Math.min(100, Math.round((target.done / target.goal) * 100)) : 0
  const filledBlocks = target ? Math.min(10, Math.round((target.done / target.goal) * 10)) : 0
  const remaining = target ? Math.max(0, target.goal - target.done) : 0

  return (
    <div>
      <PageHeader title="Command center" subtitle="Your lot. Your team. Every move in one place." />

      {error && !data && <ErrorNotice className="mb-6" message={error} onRetry={reload} />}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Available cars" value={s?.available ?? null} note={s ? `of ${s.total} vehicles` : '…'} icon="inventory" tone="bg-gold" to="/inventory" />
        <StatCard label="Active leads" value={s?.active_leads ?? null} note={s ? `+${s.new_leads_week} this week` : '…'} icon="customers" tone="bg-sky" to="/customers" />
        <StatCard
          label="Appointments"
          value={s?.appointments_today ?? null}
          note={s ? `today · ${s.appointments_upcoming} in the next 7 days` : '…'}
          icon="appointments"
          tone="bg-sage"
          to="/appointments"
        />
        <StatCard label="Completed sales" value={s?.sales_month ?? null} note={s ? `+${s.sales_week} this week · month to date` : '…'} icon="vehicle" tone="bg-rose" to="/inventory?status=Sold" />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <Panel title="Recent activity" bodyClassName="py-2">
          {loading && !data ? (
            <SkeletonLines rows={4} className="py-3" />
          ) : data && data.activity.length === 0 ? (
            <EmptyNotice title="Quiet on the lot">New sales, leads and test drives will show up here.</EmptyNotice>
          ) : (
            <ul className="divide-y divide-rule">
              {data?.activity.map((a, i) => (
                <li key={`${a.occurred_at}-${i}`} className="flex gap-4 py-3">
                  <span className={cn('mt-1.5 size-2.5 shrink-0 border-2 border-ink', BULLET_TONES[i % BULLET_TONES.length])} />
                  <span className="w-12 shrink-0 font-mono text-xs text-mist">{shortDate(a.occurred_at)}</span>
                  <div className="min-w-0">
                    <div className="font-pixel text-[15px] leading-tight text-ink">{a.title}</div>
                    <div className="mt-1 truncate font-mono text-[11px] text-mist">{a.detail}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Upcoming test drives" bodyClassName="flex flex-col">
          {loading && !data ? (
            <SkeletonLines rows={3} />
          ) : data && data.test_drives.length === 0 ? (
            <EmptyNotice title="No test drives coming up" className="flex-1">
              Book one from a vehicle or customer page.
            </EmptyNotice>
          ) : (
            <ul className="flex-1 space-y-4">
              {data?.test_drives.map((d) => (
                <li key={d.appointment_id} className="grid grid-cols-[56px_1fr] gap-x-3">
                  <span className="font-pixel text-[15px] text-ink">{time24(d.starts_at)}</span>
                  <div className="min-w-0">
                    <Link to={`/customers/${d.customer_id}`} className="font-pixel text-[15px] text-ink hover:underline">
                      {d.customer_name}
                    </Link>
                    <div className="mt-1 truncate font-mono text-[11px] text-mist">{d.vehicle_name}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link to="/appointments" className={cn(buttonVariants({ variant: 'sky' }), 'mt-4 w-full justify-start')}>
            Open schedule &gt;
          </Link>
        </Panel>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.1fr)]">
        <Panel title="Lot status">
          {lot ? (
            <>
              <div className="flex items-baseline gap-6">
                <span className="font-screen text-4xl text-ink">{lot.total}</span>
                <span className="label-caps text-[10px] text-mist">Total vehicles</span>
              </div>
              <div className="mt-4 flex h-3.5 border-2 border-ink" role="img" aria-label={`${lot.available} available, ${lot.reserved} reserved, ${lot.sold} sold`}>
                <div className="bg-sage" style={{ width: `${(lot.available / Math.max(lot.total, 1)) * 100}%` }} />
                <div className="border-x-2 border-ink bg-gold" style={{ width: `${(lot.reserved / Math.max(lot.total, 1)) * 100}%` }} />
                <div className="flex-1 bg-sky" />
              </div>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] text-mist">
                <span>{lot.available} Available</span>
                <span>{lot.reserved} Reserved</span>
                <span>{lot.sold} Sold</span>
              </div>
              <p className="mt-4 font-mono text-[11px] text-mist">{readyPct}% of your stock is ready to sell.</p>
            </>
          ) : (
            <SkeletonLines rows={3} />
          )}
        </Panel>

        <Panel title="Monthly sales target">
          {target ? (
            <>
              <div className="font-screen text-3xl text-ink">
                {target.done} / {target.goal}
              </div>
              <div className="label-caps mt-3 text-[10px] text-mist">{targetPct}% complete</div>
              <div className="mt-3 flex gap-1.5" aria-hidden>
                {Array.from({ length: 10 }, (_, i) => (
                  <span key={i} className={cn('size-4 border-2 border-ink', i < filledBlocks ? 'bg-gold' : 'bg-strip')} />
                ))}
              </div>
              <p className="mt-4 font-mono text-[11px] text-mist">
                {remaining === 0 ? 'Target hit. Every deal now is a bonus.' : `${remaining} more ${remaining === 1 ? 'deal' : 'deals'} to your goal.`}
              </p>
            </>
          ) : (
            <SkeletonLines rows={3} />
          )}
        </Panel>

        <Panel title="Next move" className="md:col-span-2 xl:col-span-1">
          <p className="font-mono text-xs text-mist">Keep your lot moving.</p>
          <div className="mt-4 space-y-3">
            <Link to="/inventory" className={cn(buttonVariants(), 'w-full justify-start')}>
              Browse inventory &gt;
            </Link>
            <Link to="/customers" className={cn(buttonVariants({ variant: 'sky' }), 'w-full justify-start')}>
              View customers &gt;
            </Link>
          </div>
        </Panel>
      </div>
    </div>
  )
}
