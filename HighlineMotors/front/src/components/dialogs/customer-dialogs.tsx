import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { api, errorMessage } from '@/lib/api'
import { FormError, FormField } from './form-bits'

const EMPTY = { first_name: '', last_name: '', email: '', phone: '' }

// POST /api/customers takes first name, last name, email and phone numbers (AddCustomerRequest)
export function NewCustomerDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: (customerId: number) => void
}) {
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(EMPTY)
      setError(null)
    }
  }, [open])

  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.first_name.trim() || !form.last_name.trim()) return setError('Enter the customer’s first and last name.')
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) return setError('Enter a valid email address.')
    if (form.phone && form.phone.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '').length !== 10) return setError('Enter a 10-digit phone number.')
    setSaving(true)
    setError(null)
    try {
      const result = await api<{ customer_id: number; code: string }>('/customers', { method: 'POST', body: form })
      toast.success(`Customer ${result.code} added`)
      onOpenChange(false)
      onCreated(result.customer_id)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New customer</DialogTitle>
          <DialogDescription>You can book a test drive right after.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <FormField id="c-first" label="First name">
            <Input id="c-first" autoComplete="off" maxLength={50} value={form.first_name} onChange={set('first_name')} />
          </FormField>
          <FormField id="c-last" label="Last name">
            <Input id="c-last" autoComplete="off" maxLength={50} value={form.last_name} onChange={set('last_name')} />
          </FormField>
          <FormField id="c-email" label="Email">
            <Input id="c-email" type="email" value={form.email} onChange={set('email')} />
          </FormField>
          <FormField id="c-phone" label="Phone (optional)">
            <Input id="c-phone" type="tel" placeholder="(818) 555-0100" value={form.phone} onChange={set('phone')} />
          </FormField>
          <div className="sm:col-span-2">
            <FormError message={error} />
          </div>
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="paper" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Add customer >'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function NoteDialog({
  open,
  onOpenChange,
  customerId,
  current,
  onDone,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  customerId: number
  current: string | null
  onDone?: () => void
}) {
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setNote(current ?? '')
      setError(null)
    }
  }, [open, current])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!note.trim()) return setError('Write a note first.')
    setSaving(true)
    setError(null)
    try {
      await api(`/customers/${customerId}/note`, { method: 'PUT', body: { note: note.trim() } })
      toast.success('Note saved')
      onOpenChange(false)
      onDone?.()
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
          <DialogTitle>Latest note</DialogTitle>
          <DialogDescription>Saved in this browser only: the database has no notes column yet.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField id="note" label="Note">
            <Textarea id="note" rows={5} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} />
          </FormField>
          <FormError message={error} />
          <DialogFooter>
            <Button type="button" variant="paper" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save note'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
