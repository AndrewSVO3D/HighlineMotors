import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { RescheduleDialog } from '@/components/dialogs/reschedule-dialog'
import { ScheduleDialog, type ScheduleDefaults } from '@/components/dialogs/schedule-dialog'
import { PageHeader } from '@/components/retro/page-header'
import { EmptyNotice, ErrorNotice } from '@/components/retro/states'
import { StatusBadge } from '@/components/retro/status-badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { api, errorMessage } from '@/lib/api'
import { addDays, addMinutes, dayName, longDay, mediumDate, monthYear, parts, startOfWeek, time12, time12Short } from '@/lib/format'
import { useSession } from '@/lib/session'
import type { Appointment, AppointmentStatus } from '@/lib/types'
import { useApi } from '@/lib/use-api'
import { cn } from '@/lib/utils'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export default function AppointmentsPage() {
  const { session, refresh } = useSession()
  const today = session?.today ?? ''
  const [params, setParams] = useSearchParams()
  const dayParam = params.get('day')
  const day = dayParam && DATE_RE.test(dayParam) ? dayParam : today
  const weekStart = startOfWeek(day)

  const week = useApi<{ days: { date: string; count: number }[] }>(`/appointments/week?start=${weekStart}`)
  const list = useApi<{ items: Appointment[] }>(`/appointments?day=${day}`)
  const items = useMemo(() => list.data?.items ?? [], [list.data])

  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [schedule, setSchedule] = useState<ScheduleDefaults | null>(null)
  const [rescheduleOpen, setRescheduleOpen] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!list.data) return
    if (items.some((a) => a.appointment_id === selectedId)) return
    const nowStamp = session?.now ?? ''
    const upcoming = items.find((a) => a.status === 'Scheduled' && a.starts_at >= nowStamp) ?? items.find((a) => a.status === 'Scheduled')
    setSelectedId((upcoming ?? items[0])?.appointment_id ?? null)
  }, [list.data, items, selectedId, session?.now])

  const selected = items.find((a) => a.appointment_id === selectedId) ?? null
  const upcomingCount = items.filter((a) => a.status === 'Scheduled' && a.starts_at >= (session?.now ?? '')).length

  function goToDay(next: string, keepSelection = false) {
    const p = new URLSearchParams(params)
    if (next === today) p.delete('day')
    else p.set('day', next)
    setParams(p, { replace: true })
    if (!keepSelection) setSelectedId(null)
  }

  function reloadAll() {
    list.reload()
    week.reload()
    void refresh()
  }

  async function setStatus(status: AppointmentStatus) {
    if (!selected) return
    setBusy(true)
    try {
      await api(`/appointments/${selected.appointment_id}`, { method: 'PATCH', body: { status } })
      toast.success(status === 'Cancelled' ? 'Appointment cancelled' : 'Marked as completed')
      setConfirmCancel(false)
      reloadAll()
    } catch (e) {
      toast.error(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const started = selected ? selected.starts_at <= (session?.now ?? '') : false

  return (
    <div>
      <PageHeader
        title="Appointments & test drives"
        subtitle="Keep the day running like a well-tuned engine."
        actions={
          <Button size="lg" className="min-w-[160px] justify-start" onClick={() => setSchedule({ date: day })}>
            + Schedule
          </Button>
        }
      />

      <section className="bg-paper p-4 text-ink-soft shadow-pixel">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-pixel text-2xl text-ink">{today ? monthYear(day) : ''}</h2>
          <div className="flex gap-6 font-mono text-[11px] tracking-[0.1em] uppercase">
            <button type="button" className="hover:text-ink hover:underline" onClick={() => goToDay(addDays(weekStart, -7))}>
              &lt; Previous week
            </button>
            <button type="button" className="hover:text-ink hover:underline" onClick={() => goToDay(addDays(weekStart, 7))}>
              Next week &gt;
            </button>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7 sm:gap-3" role="tablist" aria-label="Days of the week">
          {Array.from({ length: 7 }, (_, i) => {
            const date = addDays(weekStart, i)
            const count = week.data?.days.find((d) => d.date === date)?.count
            const active = date === day
            return (
              <button
                key={date}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => goToDay(date)}
                className={cn(
                  'flex flex-col items-start border-2 px-3 py-2 text-left transition-colors',
                  active ? 'border-ink bg-gold' : 'border-rule bg-paper-2 hover:border-ink',
                )}
              >
                <span className="flex w-full items-center justify-between font-mono text-[9px] tracking-[0.12em] uppercase">
                  {dayName(date)}
                  {date === today && <span className="size-1.5 bg-ink" aria-label="Today" />}
                </span>
                <span className="mt-1 flex w-full flex-wrap items-baseline justify-between gap-x-2">
                  <span className="font-screen text-2xl text-ink">{parts(date).d}</span>
                  <span className="font-mono text-[10px] text-mist">
                    {count === undefined ? '…' : `${count} ${count === 1 ? 'visit' : 'visits'}`}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
        {week.error && <p className="mt-3 font-mono text-xs text-destructive">{week.error}</p>}
      </section>

      <section className="mt-6 bg-paper text-ink-soft shadow-pixel">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
          <h2 className="font-pixel text-2xl text-ink">{today ? longDay(day) : ''}</h2>
          <div className="hidden gap-3 sm:flex">
            <StatusBadge status="Scheduled" className="min-w-[96px]" />
            <StatusBadge status="Completed" className="min-w-[96px]" />
            <StatusBadge status="Cancelled" className="min-w-[96px]" />
          </div>
        </div>

        {list.error && !list.data ? (
          <ErrorNotice className="mx-4 mb-4" message={list.error} onRetry={list.reload} />
        ) : !list.data ? (
          <div className="space-y-2 px-4 pb-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="h-11 animate-pulse bg-strip/60" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyNotice title="Nothing booked" className="border-t border-rule">
            {day < today ? 'No visits happened this day.' : 'Use + Schedule to book a test drive or meeting.'}
          </EmptyNotice>
        ) : (
          <div className={cn('transition-opacity', list.loading && 'opacity-60')}>
            <ul className="divide-y divide-rule border-t border-rule md:hidden">
              {items.map((a) => {
                const active = a.appointment_id === selectedId
                return (
                  <li key={a.appointment_id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(a.appointment_id)}
                      aria-pressed={active}
                      className={cn('grid w-full grid-cols-[72px_1fr] gap-x-3 px-4 py-3 text-left', active ? 'bg-gold-soft shadow-[inset_4px_0_0_var(--hm-gold)]' : 'bg-paper-2')}
                    >
                      <span className="font-mono text-xs">{time12(a.starts_at)}</span>
                      <span className="min-w-0">
                        <span className="flex items-start justify-between gap-2">
                          <span className="font-pixel text-base text-ink">{a.customer_name}</span>
                          <StatusBadge status={a.status} className="min-w-0 shrink-0" />
                        </span>
                        <span className="block truncate font-mono text-[10px] text-mist">
                          {a.vehicle_name ?? a.kind} · {a.duration_min} min · {a.advisor}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <table className="hidden w-full md:table">
              <thead className="bg-strip">
                <tr className="text-left font-mono text-[10px] tracking-[0.12em] text-ink-soft uppercase">
                  <th className="px-4 py-2.5 font-medium">Time</th>
                  <th className="px-4 py-2.5 font-medium">Customer</th>
                  <th className="px-4 py-2.5 font-medium">Vehicle / appointment</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="hidden px-4 py-2.5 font-medium md:table-cell">Advisor</th>
                </tr>
              </thead>
              <tbody>
                {items.map((a, i) => {
                  const active = a.appointment_id === selectedId
                  return (
                    <tr
                      key={a.appointment_id}
                      onClick={() => setSelectedId(a.appointment_id)}
                      aria-selected={active}
                      className={cn(
                        'cursor-pointer border-b border-rule transition-colors hover:bg-gold-soft',
                        active ? 'bg-gold-soft shadow-[inset_4px_0_0_var(--hm-gold)]' : i % 2 === 0 ? 'bg-paper-2' : 'bg-paper',
                      )}
                    >
                      <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">{time12(a.starts_at)}</td>
                      <td className="px-4 py-3">
                        <button type="button" className="text-left font-pixel text-lg text-ink" onClick={() => setSelectedId(a.appointment_id)}>
                          {a.customer_name}
                          {active && ' >'}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-pixel text-sm text-ink">{a.vehicle_name ?? a.kind}</div>
                        <div className="font-mono text-[10px] text-mist">
                          {a.kind} · {a.duration_min} min
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="hidden px-4 py-3 font-mono text-xs text-mist md:table-cell">{a.advisor}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 font-mono text-[10px] tracking-[0.08em] text-mist uppercase">
          <span>
            {items.length} {items.length === 1 ? 'appointment' : 'appointments'}
            {day === today && ` · ${upcomingCount} upcoming`} · All times {session?.tz ?? 'CST'}
          </span>
          {day !== today && (
            <button type="button" className="hover:text-ink hover:underline" onClick={() => goToDay(today)}>
              Jump to today
            </button>
          )}
        </div>
      </section>

      {selected && (
        <section className="mt-6 flex flex-col justify-between gap-5 bg-paper p-5 text-ink-soft shadow-pixel lg:flex-row lg:items-center">
          <div className="min-w-0">
            <h2 className="font-pixel text-2xl text-ink">
              Selected:{' '}
              <Link to={`/customers/${selected.customer_id}`} className="hover:underline">
                {selected.customer_name}
              </Link>
            </h2>
            <p className="mt-1 font-mono text-[11px] tracking-[0.06em] text-mist uppercase">
              {mediumDate(selected.starts_at)} · {time12Short(selected.starts_at)}–{time12Short(addMinutes(selected.starts_at, selected.duration_min))} ·{' '}
              {selected.vehicle_id ? (
                <Link to={`/vehicles/${selected.vehicle_id}`} className="hover:underline">
                  {selected.vehicle_name}
                </Link>
              ) : (
                selected.kind
              )}
            </p>
            <p className="mt-3 font-mono text-xs">
              {selected.notes || `${selected.kind} with ${selected.advisor}.`}
              {selected.bay && selected.status === 'Scheduled' && !selected.notes.includes(selected.bay) && ` Vehicle is in bay ${selected.bay}.`}
            </p>
          </div>
          <div className="grid shrink-0 grid-cols-2 gap-3 sm:flex">
            <Button variant="default" className="sm:min-w-[110px]" onClick={() => setSchedule({ customerId: selected.customer_id, vehicleId: selected.vehicle_id ?? undefined })}>
              Schedule
            </Button>
            <Button variant="sky" className="sm:min-w-[110px]" onClick={() => setRescheduleOpen(true)} disabled={selected.status === 'Completed'}>
              Reschedule
            </Button>
            {selected.kind === 'Service' && selected.status === 'Scheduled' && started && (
              <Button variant="sage" className="sm:min-w-[110px]" onClick={() => void setStatus('Completed')} disabled={busy}>
                Complete
              </Button>
            )}
            {/* test drives have no status column in the database, so only service visits can be cancelled */}
            <Button variant="rose" className="sm:min-w-[110px]" onClick={() => setConfirmCancel(true)} disabled={selected.status !== 'Scheduled' || selected.kind !== 'Service'}>
              Cancel
            </Button>
          </div>
        </section>
      )}

      <ScheduleDialog
        open={schedule !== null}
        onOpenChange={(open) => !open && setSchedule(null)}
        defaults={schedule ?? undefined}
        onDone={(date) => {
          goToDay(date)
          reloadAll()
        }}
      />
      {selected && (
        <RescheduleDialog
          open={rescheduleOpen}
          onOpenChange={setRescheduleOpen}
          appointment={selected}
          onDone={(date) => {
            goToDay(date, true)
            reloadAll()
          }}
        />
      )}
      <Dialog open={confirmCancel} onOpenChange={setConfirmCancel}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this visit?</DialogTitle>
            <DialogDescription>
              {selected ? `${selected.customer_name} · ${mediumDate(selected.starts_at)} at ${time12Short(selected.starts_at)}` : ''}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="paper" onClick={() => setConfirmCancel(false)}>
              Keep it
            </Button>
            <Button variant="rose" disabled={busy} onClick={() => void setStatus('Cancelled')}>
              {busy ? 'Cancelling…' : 'Cancel visit'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
