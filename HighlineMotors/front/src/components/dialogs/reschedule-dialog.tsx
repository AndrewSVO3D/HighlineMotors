import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { api, errorMessage } from '@/lib/api'
import { dateOnly, time24 } from '@/lib/format'
import { useSession } from '@/lib/session'
import type { Appointment } from '@/lib/types'
import { FormError, FormField } from './form-bits'

// PATCH /api/appointments/{id} can change the date and time (UpdateAppointmentRequest)
export function RescheduleDialog({
  open,
  onOpenChange,
  appointment,
  onDone,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  appointment: Appointment
  onDone?: (date: string) => void
}) {
  const { session } = useSession()
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setDate(dateOnly(appointment.starts_at))
    setTime(time24(appointment.starts_at))
    setError(null)
  }, [open, appointment])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!date || !time) return setError('Pick a new date and time.')
    setSaving(true)
    setError(null)
    try {
      await api(`/appointments/${appointment.appointment_id}`, { method: 'PATCH', body: { starts_at: `${date}T${time}:00` } })
      toast.success('Appointment moved')
      onOpenChange(false)
      onDone?.(date)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reschedule</DialogTitle>
          <DialogDescription>
            {appointment.customer_name} · {appointment.vehicle_name ?? appointment.kind} · with {appointment.advisor}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <FormField id="rs-date" label="Date">
            <Input id="rs-date" type="date" value={date} min={session?.today} onChange={(e) => setDate(e.target.value)} />
          </FormField>
          <FormField id="rs-time" label="Time">
            <Input id="rs-time" type="time" step={900} value={time} onChange={(e) => setTime(e.target.value)} />
          </FormField>
          <div className="sm:col-span-2">
            <FormError message={error} />
          </div>
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="paper" onClick={() => onOpenChange(false)}>
              Keep current time
            </Button>
            <Button type="submit" variant="sky" disabled={saving}>
              {saving ? 'Moving…' : 'Reschedule'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
