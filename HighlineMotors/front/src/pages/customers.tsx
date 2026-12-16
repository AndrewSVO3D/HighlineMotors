import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { NewCustomerDialog } from '@/components/dialogs/customer-dialogs'
import { PageHeader } from '@/components/retro/page-header'
import { EmptyNotice, ErrorNotice, InfoBar } from '@/components/retro/states'
import { StatusBadge } from '@/components/retro/status-badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { relativeStamp } from '@/lib/format'
import { useSession } from '@/lib/session'
import type { CustomerRow } from '@/lib/types'
import { useApi } from '@/lib/use-api'
import { useDebounced } from '@/lib/use-debounced'
import { cn } from '@/lib/utils'

export default function CustomersPage() {
  const navigate = useNavigate()
  const { session } = useSession()
  const [query, setQuery] = useState('')
  const [newOpen, setNewOpen] = useState(false)
  const q = useDebounced(query.trim())
  const { data, error, loading, reload } = useApi<{ items: CustomerRow[] }>(`/customers${q ? `?q=${encodeURIComponent(q)}` : ''}`)
  const today = session?.today ?? ''
  const items = data?.items

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle="Everyone you're working with. Next visit first."
        actions={<Button variant="sky" onClick={() => setNewOpen(true)}>+ New customer</Button>}
      />

      <div className="bg-paper p-4 shadow-pixel">
        <label className="relative block lg:w-[360px]">
          <span className="sr-only">Search customers</span>
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-xs text-mist">[Q]</span>
          <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, email, phone or CU-#" className="pl-10" />
        </label>
        <div className="mt-3 font-mono text-[10px] tracking-[0.08em] text-mist uppercase">
          {items ? `${items.length} ${items.length === 1 ? 'customer' : 'customers'}${q ? ` matching “${q}”` : ''}` : 'Loading customers…'}
        </div>
      </div>

      {error && !data && <ErrorNotice className="mt-6" message={error} onRetry={reload} />}

      <div className={cn('mt-6 bg-paper text-ink-soft shadow-pixel transition-opacity', loading && data && 'opacity-60')}>
        {items && items.length === 0 ? (
          <EmptyNotice title="No customers found">Check the spelling, or add them as a new customer.</EmptyNotice>
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead className="hidden xl:table-cell">Contact</TableHead>
                    <TableHead>Advisor</TableHead>
                    <TableHead>Leads</TableHead>
                    <TableHead>Next visit</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!items
                    ? Array.from({ length: 6 }, (_, i) => (
                        <TableRow key={i}>
                          <TableCell colSpan={6}>
                            <div className="h-8 animate-pulse bg-strip/60" />
                          </TableCell>
                        </TableRow>
                      ))
                    : items.map((c, i) => (
                        <TableRow key={c.customer_id} className={cn('group cursor-pointer', i % 2 === 0 ? 'bg-paper-2' : 'bg-paper')} onClick={() => navigate(`/customers/${c.customer_id}`)}>
                          <TableCell className="border-l-4 border-transparent group-hover:border-gold">
                            <Link to={`/customers/${c.customer_id}`} onClick={(e) => e.stopPropagation()} className="font-pixel text-base text-ink hover:underline">
                              {c.name}
                            </Link>
                            <div className="font-mono text-[10px] text-mist">{c.code}</div>
                          </TableCell>
                          <TableCell className="hidden font-mono text-[11px] text-mist xl:table-cell">
                            <div>{c.email}</div>
                            <div>{c.phone}</div>
                          </TableCell>
                          <TableCell className="font-mono text-xs">{c.assigned_to ?? '—'}</TableCell>
                          <TableCell className="font-mono text-xs">{c.active_leads ?? <span className="text-mist">—</span>}</TableCell>
                          <TableCell className="font-mono text-xs">{c.next_appointment ? relativeStamp(c.next_appointment, today) : <span className="text-mist">—</span>}</TableCell>
                          <TableCell>
                            <StatusBadge status={c.status} />
                          </TableCell>
                        </TableRow>
                      ))}
                </TableBody>
              </Table>
            </div>
            <ul className="divide-y divide-rule md:hidden">
              {!items
                ? Array.from({ length: 4 }, (_, i) => (
                    <li key={i} className="p-4">
                      <div className="h-12 animate-pulse bg-strip/60" />
                    </li>
                  ))
                : items.map((c) => (
                    <li key={c.customer_id}>
                      <Link to={`/customers/${c.customer_id}`} className="flex items-center gap-3 p-4 active:bg-gold-soft">
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-pixel text-base text-ink">{c.name}</div>
                          <div className="font-mono text-[10px] text-mist">
                            {c.code} · {c.next_appointment ? relativeStamp(c.next_appointment, today) : c.email}
                          </div>
                        </div>
                        <StatusBadge status={c.status} className="min-w-0" />
                      </Link>
                    </li>
                  ))}
            </ul>
          </>
        )}
      </div>

      <InfoBar>Open a customer to see saved vehicles, leads, visits and past purchases.</InfoBar>
      <NewCustomerDialog open={newOpen} onOpenChange={setNewOpen} onCreated={(id) => navigate(`/customers/${id}`)} />
    </div>
  )
}
