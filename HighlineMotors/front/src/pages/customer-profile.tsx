import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { NoteDialog } from '@/components/dialogs/customer-dialogs'
import { ScheduleDialog } from '@/components/dialogs/schedule-dialog'
import { PixelIcon } from '@/components/pixel/icons'
import { PageHeader } from '@/components/retro/page-header'
import { Field, Panel } from '@/components/retro/panel'
import { ErrorNotice, SkeletonBlock } from '@/components/retro/states'
import { StatusBadge } from '@/components/retro/status-badge'
import { Button } from '@/components/ui/button'
import { mediumDate, money, monthYear, relativeStamp, shortDate, time12 } from '@/lib/format'
import { useSession } from '@/lib/session'
import type { CustomerProfile } from '@/lib/types'
import { useApi } from '@/lib/use-api'
import { cn } from '@/lib/utils'

function Muted({ children }: { children: React.ReactNode }) {
  return <p className="py-3 font-mono text-xs text-mist">{children}</p>
}

export default function CustomerProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { session } = useSession()
  const { data, error, reload } = useApi<CustomerProfile>(`/customers/${id}`)
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [noteOpen, setNoteOpen] = useState(false)
  const today = session?.today ?? ''

  if (error && !data) {
    return (
      <div>
        <PageHeader title="Customer profile" />
        <ErrorNotice message={error} onRetry={reload} />
        <Button variant="paper" className="mt-6" onClick={() => navigate('/customers')}>
          &lt; Customers
        </Button>
      </div>
    )
  }

  if (!data || String(data.customer.customer_id) !== id) {
    return (
      <div>
        <SkeletonBlock className="mb-3 h-8 w-72" />
        <SkeletonBlock className="mb-8 h-4 w-60" />
        <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
          <SkeletonBlock className="h-[520px]" />
          <div className="space-y-5">
            <SkeletonBlock className="h-32" />
            <SkeletonBlock className="h-32" />
            <SkeletonBlock className="h-32" />
          </div>
        </div>
      </div>
    )
  }

  const c = data.customer
  const activeLeads = data.leads.filter((l) => l.stage !== 'Won' && l.stage !== 'Lost')
  const firstInterest = data.interests.find((v) => v.status !== 'Sold')
  const budget =
    c.budget_min && c.budget_max ? `${money(c.budget_min)}–${money(c.budget_max)}` : c.budget_max ? `Up to ${money(c.budget_max)}` : c.budget_min ? `From ${money(c.budget_min)}` : 'Not set'

  return (
    <div>
      <PageHeader
        title="Customer profile"
        subtitle={
          <>
            {c.code} / Customer since {monthYear(c.customer_since)}
          </>
        }
        actions={
          <Button variant="sky" size="lg" className="min-w-[200px] justify-start" onClick={() => setScheduleOpen(true)}>
            Schedule test drive
          </Button>
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Panel bodyClassName="space-y-5">
          <div className="label-caps text-[10px] text-mist">01 / Customer record</div>
          <div className="flex items-start gap-3">
            <PixelIcon name="customers" className="mt-1 size-7 text-ink" />
            <div className="min-w-0">
              <h2 className="font-pixel text-2xl leading-tight break-words text-ink">{c.name}</h2>
              <StatusBadge status={c.status} className="mt-2" />
            </div>
          </div>
          <div className="h-0.5 bg-rule" />
          <Field label="Email">
            <a href={`mailto:${c.email}`} className="break-all hover:underline">
              {c.email}
            </a>
          </Field>
          <Field label="Phone">
            <a href={`tel:${c.phone.replace(/[^\d+]/g, '')}`} className="hover:underline">
              {c.phone}
            </a>
          </Field>
          <Field label="Address">
            {c.street ? (
              <>
                {c.street}
                <br />
                {c.city}, {c.state} {c.zip}
              </>
            ) : (
              <span className="text-mist">Not on file</span>
            )}
          </Field>
          <Field label="Preferred contact">{c.preferred_contact}</Field>
          <Field label="Assigned to">{c.assigned_to ?? 'Unassigned'}</Field>
          <Field label="Budget">{budget}</Field>
          <div className="h-0.5 bg-rule" />
          <div>
            <div className="flex items-center justify-between">
              <span className="label-caps text-[10px] text-mist">Latest note</span>
              <Button variant="link" size="xs" className="h-auto px-0 text-[10px]" onClick={() => setNoteOpen(true)}>
                {c.latest_note ? 'Update' : 'Add note'}
              </Button>
            </div>
            {c.latest_note ? (
              <>
                <p className="mt-2 font-mono text-xs leading-relaxed whitespace-pre-line text-ink-soft">{c.latest_note}</p>
                {c.note_at && (
                  <p className="mt-3 font-mono text-[10px] text-mist">
                    {c.note_by ?? 'Staff'} · {relativeStamp(c.note_at, today)}
                  </p>
                )}
              </>
            ) : (
              <p className="mt-2 font-mono text-xs text-mist">No notes yet.</p>
            )}
          </div>
        </Panel>

        <div className="min-w-0 space-y-5">
          <Panel heading="Interested vehicles" meta={`${data.interests.length} saved ${data.interests.length === 1 ? 'vehicle' : 'vehicles'}`}>
            {data.interests.length === 0 ? (
              <Muted>No saved vehicles. Cars from this customer's open leads show up here.</Muted>
            ) : (
              <ul className="space-y-1">
                {data.interests.map((v, i) => (
                  <li key={v.vehicle_id}>
                    <Link
                      to={`/vehicles/${v.vehicle_id}`}
                      className={cn('grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-3 py-2.5 hover:bg-gold-soft sm:grid-cols-[1fr_120px_auto]', i === 0 ? 'bg-gold-soft' : 'bg-paper-2')}
                    >
                      <span className="font-pixel text-base text-ink">
                        {v.name}
                        {i === 0 && ' >'}
                      </span>
                      <span className="font-mono text-xs sm:text-right">{money(v.price)}</span>
                      <StatusBadge status={v.status} className="col-start-2 row-span-2 row-start-1 sm:col-start-3" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel heading="Current leads">
            {activeLeads.length === 0 ? (
              <Muted>No open leads.</Muted>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[440px] font-mono text-xs">
                  <thead>
                    <tr className="text-left text-[10px] tracking-[0.1em] text-mist uppercase">
                      <th className="pb-2 font-medium">Lead / vehicle</th>
                      <th className="pb-2 font-medium">Stage</th>
                      <th className="pb-2 font-medium">Last contact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {activeLeads.map((l) => (
                      <tr key={l.lead_id}>
                        <td className="py-2.5">
                          {l.vehicle_id ? (
                            <Link to={`/vehicles/${l.vehicle_id}`} className="hover:underline">
                              {l.code} / {l.vehicle_name}
                            </Link>
                          ) : (
                            l.code
                          )}
                        </td>
                        <td className="py-2.5">
                          <StatusBadge status={l.stage} />
                        </td>
                        <td className="py-2.5">{relativeStamp(l.last_contact, today)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <Panel
            heading="Test drives & appointments"
            action={
              <Button size="sm" className="font-mono text-xs" onClick={() => setScheduleOpen(true)}>
                Schedule test drive &gt;
              </Button>
            }
          >
            {data.appointments.length === 0 ? (
              <Muted>No visits yet.</Muted>
            ) : (
              <ul className="divide-y divide-rule">
                {data.appointments.map((a) => (
                  <li key={a.appointment_id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-3 sm:grid-cols-[150px_1fr_auto]">
                    <span className="font-mono text-[11px] text-mist uppercase">
                      {shortDate(a.starts_at)} · {time12(a.starts_at)}
                    </span>
                    <div className="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto">
                      <div className="font-pixel text-base text-ink">{a.vehicle_name ?? a.kind}</div>
                      <div className="font-mono text-[10px] text-mist">
                        {a.kind === 'Test drive' ? '' : `${a.kind} · `}
                        {a.duration_min} min · {a.advisor}
                      </div>
                    </div>
                    <StatusBadge status={a.status} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel heading="Sales history">
            {data.sales.length === 0 ? (
              <Muted>No purchases yet.</Muted>
            ) : (
              <ul className="divide-y divide-rule">
                {data.sales.map((s) => (
                  <li key={s.sale_id} className="flex flex-wrap items-center justify-between gap-4 py-3">
                    <div>
                      {s.vehicle_id ? (
                        <Link to={`/vehicles/${s.vehicle_id}`} className="font-pixel text-lg text-ink hover:underline">
                          {s.vehicle_label}
                        </Link>
                      ) : (
                        <div className="font-pixel text-lg text-ink">{s.vehicle_label}</div>
                      )}
                      <div className="font-mono text-[10px] text-mist uppercase">
                        {mediumDate(s.sale_date)} · {s.code}
                      </div>
                    </div>
                    <div className="flex items-center gap-5">
                      <span className="font-screen text-2xl text-ink">{money(s.sale_price)}</span>
                      <StatusBadge status={s.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>

      <ScheduleDialog
        open={scheduleOpen}
        onOpenChange={setScheduleOpen}
        defaults={{ customerId: c.customer_id, vehicleId: firstInterest?.vehicle_id, kind: 'Test drive' }}
        onDone={reload}
      />
      <NoteDialog open={noteOpen} onOpenChange={setNoteOpen} customerId={c.customer_id} current={c.latest_note} onDone={reload} />
    </div>
  )
}
