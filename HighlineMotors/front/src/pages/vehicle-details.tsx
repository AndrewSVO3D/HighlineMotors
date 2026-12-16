import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { EditVehicleDialog } from '@/components/dialogs/edit-vehicle-dialog'
import { SaleDialog } from '@/components/dialogs/sale-dialog'
import { ScheduleDialog } from '@/components/dialogs/schedule-dialog'
import { PixelCar } from '@/components/pixel/cars'
import { PageHeader } from '@/components/retro/page-header'
import { Field, Panel } from '@/components/retro/panel'
import { EmptyNotice, ErrorNotice, SkeletonBlock, SkeletonLines } from '@/components/retro/states'
import { StatusBadge } from '@/components/retro/status-badge'
import { Button } from '@/components/ui/button'
import { mediumDate, miles, money, relativeDay, shortDate, time12Short, vehicleTitle } from '@/lib/format'
import { rememberVehicle } from '@/lib/recent'
import { useSession } from '@/lib/session'
import type { VehicleDetail, VehicleList } from '@/lib/types'
import { useApi } from '@/lib/use-api'
import { cn } from '@/lib/utils'

export function VehicleDetailsIndex() {
  const { data, error, reload } = useApi<VehicleList>('/vehicles?page_size=1')
  if (error) return <ErrorNotice message={error} onRetry={reload} />
  if (!data) return <SkeletonLines rows={4} />
  if (data.items.length === 0) return <EmptyNotice title="No vehicles yet">Add stock to see vehicle details.</EmptyNotice>
  return <Navigate to={`/vehicles/${data.items[0].vehicle_id}`} replace />
}

function interestSummary(lead: VehicleDetail['interest'][number], today: string) {
  if (lead.next_appointment) {
    return `Test drive ${relativeDay(lead.next_appointment, today)} · ${time12Short(lead.next_appointment)}`
  }
  const stageText: Record<string, string> = {
    New: 'New inquiry',
    Contacted: 'Contacted',
    Scheduled: 'Visit scheduled',
    Negotiating: 'Negotiating',
  }
  return `${stageText[lead.stage] ?? lead.stage} · ${shortDate(lead.last_contact)}`
}

export default function VehicleDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { session } = useSession()
  const { data, error, reload } = useApi<VehicleDetail>(`/vehicles/${id}`)
  const [editOpen, setEditOpen] = useState(false)
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [saleOpen, setSaleOpen] = useState(false)

  useEffect(() => {
    if (data) rememberVehicle(data.vehicle.vehicle_id)
  }, [data])

  if (error && !data) {
    return (
      <div>
        <PageHeader title="Vehicle details" />
        <ErrorNotice message={error} onRetry={reload} />
        <Button variant="paper" className="mt-6" onClick={() => navigate('/inventory')}>
          &lt; Inventory
        </Button>
      </div>
    )
  }

  if (!data || String(data.vehicle.vehicle_id) !== id) {
    return (
      <div>
        <SkeletonBlock className="mb-3 h-8 w-80" />
        <SkeletonBlock className="mb-8 h-4 w-64" />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <SkeletonBlock className="h-64" />
          <SkeletonBlock className="h-64" />
        </div>
      </div>
    )
  }

  const v = data.vehicle
  const sold = v.status === 'Sold'
  const assigned = [...new Set(data.interest.map((l) => l.assigned_to).filter(Boolean))]
  const today = session?.today ?? ''

  return (
    <div>
      <PageHeader title={vehicleTitle(v, true)} subtitle={<span className="uppercase">Stock {v.stock_no} / VIN {v.vin}</span>} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <Panel bodyClassName="flex h-full flex-col">
          <div className="label-caps mb-3 text-[10px] text-mist">01 / Vehicle preview</div>
          <div className="grid-paper flex flex-1 items-center justify-center border border-rule px-6 py-10">
            <PixelCar body={v.body_style} color={v.color} label={`${v.color} ${v.body_style.toLowerCase()}`} className="pixelated h-auto w-full max-w-[260px]" />
          </div>
          <div className="mt-3 flex justify-between font-mono text-[10px] tracking-[0.1em] text-ink-soft uppercase">
            <span>
              {v.color} / {v.trim_level} / {v.body_style}
            </span>
            <span>
              {v.drivetrain} / {v.fuel} / {v.horsepower} hp
            </span>
          </div>
        </Panel>

        <Panel>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-pixel text-2xl text-ink">{vehicleTitle(v, true)}</h2>
              <div className="mt-1 font-mono text-[11px] text-mist">
                {v.stock_no} · {v.vin}
              </div>
            </div>
            <StatusBadge status={v.status} className="min-w-[88px]" />
          </div>
          <div className="label-caps mt-6 text-[10px] text-mist">Asking price</div>
          <div className="mt-1 font-screen text-4xl text-ink">{money(v.price)}</div>
          <p className="mt-2 font-mono text-[10px] text-mist">Excludes tax, title and registration.</p>
          <div className="my-5 h-0.5 bg-rule" />
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
            <Field label="Mileage">
              <span className="font-pixel text-base text-ink">{miles(v.mileage)}</span>
            </Field>
            <Field label="Year">
              <span className="font-pixel text-base text-ink">{v.year}</span>
            </Field>
            <Field label="Color">
              <span className="font-pixel text-base text-ink">{v.color}</span>
            </Field>
            <Field label="Transmission">
              <span className="font-pixel text-base text-ink">{v.transmission}</span>
            </Field>
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
        <Button variant="paper" className="justify-start font-mono text-xs" onClick={() => setEditOpen(true)}>
          Edit vehicle
        </Button>
        <Button className="justify-start font-mono text-xs" onClick={() => setScheduleOpen(true)} disabled={sold}>
          Schedule test drive
        </Button>
        <Button variant="sage" className="justify-start font-mono text-xs" onClick={() => setSaleOpen(true)} disabled={sold}>
          Create sale
        </Button>
        <Button variant="paper" className="justify-start font-mono text-xs" onClick={() => navigate('/inventory')}>
          &lt; Inventory
        </Button>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel heading="Vehicle history" meta="Complete service record">
          {data.history.length === 0 ? (
            <EmptyNotice title="No history yet" />
          ) : (
            <ol className="relative mt-2">
              {data.history.map((h, i) => (
                <li key={h.event_id} className="relative grid grid-cols-[18px_64px_1fr] gap-x-3 pb-5 last:pb-0">
                  {i < data.history.length - 1 && <span className="absolute top-3 bottom-0 left-[7px] w-0.5 bg-sage" aria-hidden />}
                  <span className={cn('relative mt-1 size-3.5 border-2 border-ink', h.title === 'Sold' ? 'bg-rose' : 'bg-sage')} aria-hidden />
                  <span className="pt-0.5 font-mono text-[11px] text-mist uppercase">{shortDate(h.event_date)}</span>
                  <div>
                    <div className="font-pixel text-base text-ink">{h.title}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-mist">{h.detail}</div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Panel>

        <Panel heading="Customer interest">
          {data.sale && (
            <div className="mb-4 border-2 border-ink bg-sage-soft p-3">
              <div className="label-caps text-[10px]">Sold · {data.sale.code}</div>
              <Link to={`/customers/${data.sale.customer_id}`} className="mt-1 block font-pixel text-lg text-ink hover:underline">
                {data.sale.customer_name} &gt;
              </Link>
              <div className="font-mono text-[11px] text-ink-soft">
                {money(data.sale.sale_price)} · {mediumDate(data.sale.sale_date)}
              </div>
            </div>
          )}
          <div className="label-caps text-[10px] text-mist">
            {data.interest.length} active {data.interest.length === 1 ? 'lead' : 'leads'}
          </div>
          {data.interest.length === 0 ? (
            <p className="mt-4 font-mono text-xs text-mist">{sold ? 'Leads closed when the vehicle sold.' : 'No one has asked about this vehicle yet.'}</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {data.interest.map((lead, i) => (
                <li key={lead.lead_id} className={cn(i === 0 && 'border-2 border-rule bg-paper-3 p-3')}>
                  <Link to={`/customers/${lead.customer_id}`} className="font-pixel text-lg text-ink hover:underline">
                    {lead.customer_name}
                    {i === 0 && ' >'}
                  </Link>
                  <div className="mt-0.5 font-mono text-[11px] text-mist">{interestSummary(lead, today)}</div>
                </li>
              ))}
            </ul>
          )}
          {assigned.length > 0 && <p className="mt-6 font-mono text-[11px] text-mist">Assigned to {assigned.join(', ')}</p>}
        </Panel>
      </div>

      <EditVehicleDialog open={editOpen} onOpenChange={setEditOpen} vehicle={v} onDone={reload} />
      <ScheduleDialog
        open={scheduleOpen}
        onOpenChange={setScheduleOpen}
        defaults={{ vehicleId: v.vehicle_id, customerId: data.interest[0]?.customer_id, kind: 'Test drive' }}
        onDone={reload}
      />
      <SaleDialog
        open={saleOpen}
        onOpenChange={setSaleOpen}
        vehicle={{ id: v.vehicle_id, name: vehicleTitle(v, true), price: v.price }}
        defaultCustomerId={data.interest[0]?.customer_id}
        onDone={reload}
      />
    </div>
  )
}
