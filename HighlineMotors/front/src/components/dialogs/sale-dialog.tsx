import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { api, errorMessage } from '@/lib/api'
import { money } from '@/lib/format'
import { useSession } from '@/lib/session'
import type { PendingBuyer } from '@/lib/types'
import { useApi } from '@/lib/use-api'
import { FormError, FormField, PickOne } from './form-bits'

// A sale happens by closing a PENDING deal (PATCH /api/deals/{id}/close). The backend's observers
// then close the lead, mark the car SOLD and create the sale + commission rows.
export function SaleDialog({
  open,
  onOpenChange,
  vehicle,
  onDone,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  vehicle: { id: string; name: string; price: number }
  defaultCustomerId?: number
  onDone?: () => void
}) {
  const { staff, refresh } = useSession()
  const buyers = useApi<{ items: PendingBuyer[] }>(open ? `/vehicles/${encodeURIComponent(vehicle.id)}/buyers` : null)
  const [dealId, setDealId] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const items = buyers.data?.items ?? []
  useEffect(() => {
    if (!open) return
    setDealId(items.length === 1 ? String(items[0].deal_id) : '')
    setError(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, buyers.data])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!dealId) return setError('Choose the buyer.')
    setSaving(true)
    setError(null)
    try {
      const result = await api<{ code: string }>('/sales', { method: 'POST', body: { deal_id: Number(dealId) } })
      toast.success(`Sale ${result.code} recorded`)
      onOpenChange(false)
      onDone?.()
      void refresh()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const chosen = items.find((b) => String(b.deal_id) === dealId)
  const options = items.map((b) => ({ value: String(b.deal_id), label: `${b.name} · ${b.code} · deal ${money(b.deal_price)}` }))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create sale</DialogTitle>
          <DialogDescription>
            {vehicle.name} · asking {money(vehicle.price)}. Closing the deal marks the car sold, closes the lead and records the commission.
          </DialogDescription>
        </DialogHeader>
        {buyers.error && <FormError message={buyers.error} />}
        <form onSubmit={handleSubmit} className="space-y-4">
          {buyers.data && items.length === 0 ? (
            <p className="border-2 border-rule bg-paper-2 px-3 py-2 font-mono text-xs text-ink-soft">
              No one has a pending deal on this car yet, so there's nothing to close.
            </p>
          ) : (
            <FormField
              id="sale-deal"
              label="Buyer (pending deal)"
              hint={chosen ? `Final price ${money(chosen.deal_price)} · recorded by ${staff?.name ?? 'you'}` : undefined}
            >
              <PickOne id="sale-deal" value={dealId} onChange={setDealId} options={options} placeholder={buyers.data ? 'Choose buyer' : 'Loading…'} disabled={!buyers.data} />
            </FormField>
          )}
          <FormError message={error} />
          <DialogFooter>
            <Button type="button" variant="paper" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="sage" disabled={saving || !dealId}>
              {saving ? 'Recording…' : 'Close deal >'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
