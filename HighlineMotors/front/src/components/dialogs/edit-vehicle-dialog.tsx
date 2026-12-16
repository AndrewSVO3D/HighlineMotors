import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { api, errorMessage } from '@/lib/api'
import { useSession } from '@/lib/session'
import type { Vehicle } from '@/lib/types'
import { FormError, FormField, PickOne } from './form-bits'

const COLORS = ['Silver', 'White', 'Black', 'Gray', 'Blue', 'Red', 'Green', 'Gold']

export function EditVehicleDialog({
  open,
  onOpenChange,
  vehicle,
  onDone,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  vehicle: Vehicle
  onDone?: () => void
}) {
  const { refresh } = useSession()
  const [price, setPrice] = useState('')
  const [mileage, setMileage] = useState('')
  const [color, setColor] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const sold = vehicle.status === 'Sold'

  useEffect(() => {
    if (!open) return
    setPrice(String(Math.round(vehicle.price)))
    setMileage(String(vehicle.mileage))
    setColor(vehicle.color)
    setStatus(vehicle.status)
    setError(null)
  }, [open, vehicle])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const p = Number(price.replace(/[$,\s]/g, ''))
    const m = Number(mileage.replace(/[,\s]/g, ''))
    if (!Number.isFinite(p) || p <= 0) return setError('Enter a valid asking price.')
    if (!Number.isInteger(m) || m < 0) return setError('Enter mileage as a whole number.')
    setSaving(true)
    setError(null)
    try {
      const body: Record<string, unknown> = { price: p, mileage: m, color }
      if (!sold) body.status = status
      const result = await api<{ changed: string[] }>(`/vehicles/${vehicle.vehicle_id}`, { method: 'PATCH', body })
      toast.success(result.changed.length ? 'Vehicle updated' : 'No changes to save')
      onOpenChange(false)
      onDone?.()
      void refresh()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const colorOptions = [...new Set([vehicle.color, ...COLORS])].map((c) => ({ value: c, label: c }))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit vehicle</DialogTitle>
          <DialogDescription>
            {vehicle.stock_no} · VIN {vehicle.vin}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <FormField id="v-price" label="Asking price (USD)">
            <Input id="v-price" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} />
          </FormField>
          <FormField id="v-mileage" label="Mileage">
            <Input id="v-mileage" inputMode="numeric" value={mileage} onChange={(e) => setMileage(e.target.value)} />
          </FormField>
          <FormField id="v-color" label="Color" className="sm:col-span-2">
            <PickOne id="v-color" value={color} onChange={setColor} options={colorOptions} placeholder="Color" />
          </FormField>
          <FormField id="v-status" label="Status" className="sm:col-span-2" hint={sold ? 'Sold vehicles keep their status.' : 'Use Create sale to mark it sold.'}>
            <PickOne
              id="v-status"
              value={status}
              onChange={setStatus}
              options={sold ? [{ value: 'Sold', label: 'Sold' }] : [{ value: 'Available', label: 'Available' }, { value: 'Reserved', label: 'Reserved' }, { value: 'In service', label: 'In service' }]}
              placeholder="Status"
              disabled={sold}
            />
          </FormField>
          <div className="sm:col-span-2">
            <FormError message={error} />
          </div>
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="paper" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
