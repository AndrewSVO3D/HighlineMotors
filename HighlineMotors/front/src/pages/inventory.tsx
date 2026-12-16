import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { PixelCar } from '@/components/pixel/cars'
import { PageHeader } from '@/components/retro/page-header'
import { Pagination } from '@/components/retro/pagination'
import { EmptyNotice, ErrorNotice, InfoBar } from '@/components/retro/states'
import { StatusBadge } from '@/components/retro/status-badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { money, vehicleTitle } from '@/lib/format'
import type { VehicleList, VehicleStatus } from '@/lib/types'
import { useApi } from '@/lib/use-api'
import { useDebounced } from '@/lib/use-debounced'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 6
const FILTERS: { label: string; value: VehicleStatus | null }[] = [
  { label: 'All', value: null },
  { label: 'Available', value: 'Available' },
  { label: 'Reserved', value: 'Reserved' },
  { label: 'Sold', value: 'Sold' },
  { label: 'In service', value: 'In service' },
]

function isStatus(value: string | null): value is VehicleStatus {
  return value === 'Available' || value === 'Reserved' || value === 'Sold' || value === 'In service'
}

export default function InventoryPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const statusParam = params.get('status')
  const status = isStatus(statusParam) ? statusParam : null
  const page = Math.max(1, Number(params.get('page')) || 1)
  const [query, setQuery] = useState(params.get('q') ?? '')
  const debounced = useDebounced(query.trim())

  function update(next: { q?: string; status?: VehicleStatus | null; page?: number }) {
    const p = new URLSearchParams(params)
    if (next.q !== undefined) {
      if (next.q) p.set('q', next.q)
      else p.delete('q')
    }
    if (next.status !== undefined) {
      if (next.status) p.set('status', next.status)
      else p.delete('status')
    }
    if (next.page !== undefined) {
      if (next.page > 1) p.set('page', String(next.page))
      else p.delete('page')
    }
    setParams(p, { replace: true })
  }

  useEffect(() => {
    if ((params.get('q') ?? '') !== debounced) update({ q: debounced, page: 1 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  const qs = new URLSearchParams({ page: String(page), page_size: String(PAGE_SIZE) })
  if (status) qs.set('status', status)
  if (params.get('q')) qs.set('q', params.get('q')!)
  const { data, error, loading, reload } = useApi<VehicleList>(`/vehicles?${qs}`)

  const counts = data?.counts
  const pages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1
  const first = data && data.total ? (page - 1) * PAGE_SIZE + 1 : 0
  const last = data ? Math.min(page * PAGE_SIZE, data.total) : 0

  return (
    <div>
      <PageHeader title="Vehicle inventory" subtitle="Manage every vehicle on your lot." />

      <div className="bg-paper p-4 text-ink-soft shadow-pixel">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative lg:w-[340px]">
            <span className="sr-only">Search inventory</span>
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-xs text-mist">[Q]</span>
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search make, model or VIN"
              className="pl-10"
              type="search"
            />
          </label>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" role="tablist" aria-label="Filter by status">
            {FILTERS.map((f) => {
              const active = status === f.value
              const count = counts ? (f.value ? counts[f.value] : counts.all) : null
              return (
                <Button
                  key={f.label}
                  role="tab"
                  aria-selected={active}
                  variant={active ? 'default' : 'outline'}
                  className={cn('justify-start font-mono text-xs shadow-none sm:min-w-[100px]', !active && 'bg-paper-2')}
                  onClick={() => update({ status: f.value, page: 1 })}
                >
                  {f.label} {count ?? ''}
                </Button>
              )
            })}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap justify-between gap-2 font-mono text-[10px] tracking-[0.08em] text-mist uppercase">
          <span>Lot overview</span>
          {counts && (
            <span>
              {counts.all} vehicles / {counts.Available} available / {counts.Reserved} reserved / {counts.Sold} sold
            </span>
          )}
        </div>
      </div>

      {error && !data && <ErrorNotice className="mt-6" message={error} onRetry={reload} />}

      <div className={cn('mt-6 bg-paper text-ink-soft shadow-pixel transition-opacity', loading && data && 'opacity-60')}>
        {data && data.items.length === 0 ? (
          <EmptyNotice title="No vehicles match">
            {params.get('q') ? `Nothing found for “${params.get('q')}”. ` : ''}Try a different search or filter.
          </EmptyNotice>
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Year</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead className="hidden lg:table-cell">VIN</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!data
                    ? Array.from({ length: PAGE_SIZE }, (_, i) => (
                        <TableRow key={i}>
                          <TableCell colSpan={6}>
                            <div className="h-9 animate-pulse bg-strip/60" />
                          </TableCell>
                        </TableRow>
                      ))
                    : data.items.map((v, i) => (
                        <TableRow
                          key={v.vehicle_id}
                          className={cn('group cursor-pointer', i % 2 === 0 ? 'bg-paper-2' : 'bg-paper')}
                          onClick={() => navigate(`/vehicles/${v.vehicle_id}`)}
                        >
                          <TableCell className="border-l-4 border-transparent group-hover:border-gold">
                            <div className="flex items-center gap-4">
                              <PixelCar body={v.body_style} color={v.color} className="h-4 w-12 shrink-0" />
                              <div>
                                <div className="font-pixel text-base text-ink">{vehicleTitle(v)}</div>
                                <div className="font-mono text-[10px] text-mist">
                                  {v.stock_no} · {v.color}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-xs">{v.year}</TableCell>
                          <TableCell className="font-mono text-xs">{money(v.price)}</TableCell>
                          <TableCell className="hidden font-mono text-[11px] text-mist lg:table-cell">{v.vin}</TableCell>
                          <TableCell>
                            <StatusBadge status={v.status} />
                          </TableCell>
                          <TableCell>
                            <Link
                              to={`/vehicles/${v.vehicle_id}`}
                              onClick={(e) => e.stopPropagation()}
                              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'w-24 justify-start font-mono text-xs group-hover:bg-gold')}
                            >
                              Details &gt;
                            </Link>
                          </TableCell>
                        </TableRow>
                      ))}
                </TableBody>
              </Table>
            </div>

            <ul className="divide-y divide-rule md:hidden">
              {!data
                ? Array.from({ length: 4 }, (_, i) => (
                    <li key={i} className="p-4">
                      <div className="h-14 animate-pulse bg-strip/60" />
                    </li>
                  ))
                : data.items.map((v) => (
                    <li key={v.vehicle_id}>
                      <Link to={`/vehicles/${v.vehicle_id}`} className="flex items-center gap-4 p-4 active:bg-gold-soft">
                        <PixelCar body={v.body_style} color={v.color} className="h-5 w-14 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-pixel text-base text-ink">{vehicleTitle(v, true)}</div>
                          <div className="font-mono text-[10px] text-mist">
                            {v.stock_no} · {v.color} · {money(v.price)}
                          </div>
                        </div>
                        <StatusBadge status={v.status} className="min-w-0" />
                      </Link>
                    </li>
                  ))}
            </ul>
          </>
        )}

        {data && data.total > 0 && (
          <div className="flex flex-col items-start justify-between gap-3 border-t border-rule px-4 py-3 sm:flex-row sm:items-center">
            <span className="font-mono text-[11px] text-mist">
              Showing {first}–{last} of {data.total} vehicles
            </span>
            <Pagination page={page} pages={pages} onPage={(p) => update({ page: p })} />
          </div>
        )}
      </div>

      <InfoBar>Select a vehicle to view its history, schedule a test drive or start a sale.</InfoBar>
    </div>
  )
}
