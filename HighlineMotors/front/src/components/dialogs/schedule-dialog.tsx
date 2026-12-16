import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { api, errorMessage } from '@/lib/api'
import { addDays, parts } from '@/lib/format'
import { useSession } from '@/lib/session'
import type { AppointmentKind, Lookups } from '@/lib/types'
import { useApi } from '@/lib/use-api'
import { useDebounced } from '@/lib/use-debounced'
import { FormError, FormField, PickOne } from './form-bits'

// the backend has two kinds of appointment (Simple Factory: TEST_DRIVE or SERVICE)
const KINDS: AppointmentKind[] = ['Test drive', 'Service']

function nextSlot(now: string, today: string) {
  const { hh, mm } = parts(now)
  let minutes = hh * 60 + mm + 30
  minutes = Math.ceil(minutes / 30) * 30
  if (minutes < 9 * 60) minutes = 9 * 60
  if (minutes > 18 * 60) return { date: addDays(today, 1), time: '10:00' }
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return { date: today, time: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` }
}

export type ScheduleDefaults = { customerId?: number; vehicleId?: string; kind?: AppointmentKind; date?: string }

export function ScheduleDialog({
  open,
  onOpenChange,
  defaults,
  onDone,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaults?: ScheduleDefaults
  onDone?: (date: string) => void
}) {
  const { session, staff, refresh } = useSession()
  const [customerId, setCustomerId] = useState('')
  const [vehicleId, setVehicleId] = useState('')
  const [advisorId, setAdvisorId] = useState('')
  const [kind, setKind] = useState<AppointmentKind>('Test drive')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [notes, setNotes] = useState('')
  const [customerQuery, setCustomerQuery] = useState('')
  const [vehicleQuery, setVehicleQuery] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // there are thousands of customers and cars, so the pickers search as you type
  const cq = useDebounced(customerQuery.trim())
  const vq = useDebounced(vehicleQuery.trim())
  const lookupQs = new URLSearchParams({ cq, vq })
  if (customerId) lookupQs.set('cid', customerId)
  if (vehicleId) lookupQs.set('vin', vehicleId)
  const lookups = useApi<Lookups>(open ? `/lookups?${lookupQs}` : null)

  useEffect(() => {
    if (!open || !session) return
    const slot = nextSlot(session.now, session.today)
    setCustomerId(defaults?.customerId ? String(defaults.customerId) : '')
    setVehicleId(defaults?.vehicleId ?? '')
    setAdvisorId(staff && staff.role === 'Salesperson' ? String(staff.staff_id) : '')
    setKind(defaults?.kind ?? 'Test drive')
    setDate(defaults?.date && defaults.date > session.today ? defaults.date : slot.date)
    setTime(defaults?.date && defaults.date > session.today ? '10:00' : slot.time)
    setNotes('')
    setCustomerQuery('')
    setVehicleQuery('')
    setError(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const testDrive = kind === 'Test drive'

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!customerId) return setError('Choose a customer.')
    if (!vehicleId) return setError(testDrive ? 'Choose the vehicle for this test drive.' : 'Choose the vehicle that needs service.')
    if (testDrive && !advisorId) return setError('Choose the salesperson riding along.')
    if (!date || !time) return setError('Pick a date and time.')
    setSaving(true)
    setError(null)
    try {
      await api('/appointments', {
        method: 'POST',
        body: {
          customer_id: Number(customerId),
          vehicle_id: vehicleId,
          advisor_id: testDrive ? Number(advisorId) : null,
          starts_at: `${date}T${time}:00`,
          kind,
          notes,
        },
      })
      toast.success(`${kind} booked`)
      onOpenChange(false)
      onDone?.(date)
      void refresh()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const data = lookups.data
  const customerOptions = data?.customers.map((c) => ({ value: String(c.id), label: `${c.name} · ${c.code}` })) ?? []
  const vehicleOptions = data?.vehicles.map((v) => ({ value: v.id, label: `${v.name} · ${v.stock_no}${v.status !== 'Available' ? ` (${v.status.toLowerCase()})` : ''}` })) ?? []
  const staffOptions = data?.staff.map((s) => ({ value: String(s.id), label: s.name })) ?? []

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Schedule a visit</DialogTitle>
          <DialogDescription>Times are dealership time ({session?.tz ?? 'local'}).</DialogDescription>
        </DialogHeader>
        {lookups.error && <FormError message={lookups.error} />}
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <FormField id="appt-kind" label="Type">
            <PickOne id="appt-kind" value={kind} onChange={(v) => setKind(v as AppointmentKind)} options={KINDS.map((k) => ({ value: k, label: k }))} placeholder="Type" />
          </FormField>
          {testDrive ? (
            <FormField id="appt-advisor" label="Salesperson">
              <PickOne id="appt-advisor" value={advisorId} onChange={setAdvisorId} options={staffOptions} placeholder={data ? 'Choose salesperson' : 'Loading…'} disabled={!data} />
            </FormField>
          ) : (
            <div />
          )}
          <FormField id="appt-customer" label="Customer" className="sm:col-span-2">
            <Input value={customerQuery} onChange={(e) => setCustomerQuery(e.target.value)} placeholder="Search name, email, phone or CU-#" type="search" />
            <PickOne id="appt-customer" value={customerId} onChange={setCustomerId} options={customerOptions} placeholder={data ? `Choose customer (${customerOptions.length} shown)` : 'Loading…'} disabled={!data} />
          </FormField>
          <FormField id="appt-vehicle" label="Vehicle" className="sm:col-span-2">
            <Input value={vehicleQuery} onChange={(e) => setVehicleQuery(e.target.value)} placeholder="Search available cars by make, model or VIN" type="search" />
            <PickOne id="appt-vehicle" value={vehicleId} onChange={setVehicleId} options={vehicleOptions} placeholder={data ? `Choose vehicle (${vehicleOptions.length} shown)` : 'Loading…'} disabled={!data} />
          </FormField>
          <FormField id="appt-date" label="Date">
            <Input id="appt-date" type="date" value={date} min={session?.today} onChange={(e) => setDate(e.target.value)} />
          </FormField>
          <FormField id="appt-time" label="Time">
            <Input id="appt-time" type="time" step={900} value={time} onChange={(e) => setTime(e.target.value)} />
          </FormField>
          <FormField id="appt-notes" label={testDrive ? 'Notes' : 'What needs service?'} className="sm:col-span-2">
            <Textarea
              id="appt-notes"
              value={notes}
              maxLength={testDrive ? 470 : 255}
              placeholder={testDrive ? 'Where to meet, what to prepare…' : 'Oil change, brake noise…'}
              onChange={(e) => setNotes(e.target.value)}
            />
          </FormField>
          <div className="sm:col-span-2">
            <FormError message={error} />
          </div>
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="paper" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !data}>
              {saving ? 'Booking…' : 'Book visit >'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
