// The translator (Adapter pattern) between Sofiia's pages and the ASP.NET backend.
//
// Her pages ask for things like api('/vehicles?page=2&status=Sold') or api('/customers/12'),
// shaped the way her design needs them. Each handler below calls the real endpoints
// (GET /api/vehicles, /api/leads, /api/deals, ...) and reshapes the answers into what the page expects.
// So the pages barely changed, and the backend keeps its own clean API.
import type {
  Appointment,
  CustomerProfile,
  CustomerRow,
  Dashboard,
  Lookups,
  PendingBuyer,
  SessionInfo,
  Staff,
  VehicleDetail,
  VehicleList,
} from '@/lib/types'
import { currentUser } from '@/lib/firebase'
import { addDays } from '@/lib/format'
import { ApiError, backend, get, type RequestInit } from './http'
import type { AppointmentDto, CustomerDto, DashboardDto, DealDto, EmployeeDto, LeadDto, SaleDto, VehicleCountsDto, VehicleDto, VehicleSummaryDto } from './dtos'
import * as m from './mappers'

// ---------- tiny helpers ----------

const pad = (n: number) => String(n).padStart(2, '0')

/** Dealership "now" as local wall-clock text, e.g. "2026-12-15T17:19:00" (same format the pages use). */
function localNow() {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`
}

function tzName() {
  const part = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName')
  return part?.value ?? 'Local'
}

const unique = <T,>(xs: T[]) => [...new Set(xs)]

async function customersById(ids: number[], signal?: AbortSignal): Promise<Map<number, CustomerDto>> {
  const list = unique(ids)
  if (list.length === 0) return new Map()
  const found = await get<CustomerDto[]>(`/customers?ids=${list.join(',')}&limit=${Math.min(500, list.length)}`, signal)
  return new Map(found.map((c) => [c.customerId, c]))
}

// Employees rarely change, so keep them for a minute instead of asking on every page.
let employeeCache: { at: number; list: EmployeeDto[] } | null = null
async function employees(signal?: AbortSignal): Promise<EmployeeDto[]> {
  if (employeeCache && Date.now() - employeeCache.at < 60_000) return employeeCache.list
  const list = await get<EmployeeDto[]>('/employees', signal)
  employeeCache = { at: Date.now(), list }
  return list
}

async function vehiclesByVin(vins: (string | null | undefined)[], signal?: AbortSignal): Promise<Map<string, VehicleDto>> {
  const list = unique(vins.filter((v): v is string => Boolean(v))).slice(0, 20)
  const found = await Promise.all(list.map((vin) => get<VehicleDto>(`/vehicles/${encodeURIComponent(vin)}`, signal).catch(() => null)))
  return new Map(found.filter((v): v is VehicleDto => v !== null).map((v) => [v.vin, v]))
}

function employeeName(list: EmployeeDto[], id: number | null | undefined) {
  const e = list.find((x) => x.employeeId === id)
  return e ? m.fullName(e) : null
}

// Notes have no column in the database yet, so they're kept in this browser only.
const NOTE_KEY = (id: number) => `hm:customer-note:${id}`
type SavedNote = { note: string; at: string; by: string | null }
function readNote(id: number): SavedNote | null {
  try {
    const raw = localStorage.getItem(NOTE_KEY(id))
    return raw ? (JSON.parse(raw) as SavedNote) : null
  } catch {
    return null
  }
}

// ---------- session ----------

let currentStaff: Staff | null = null

async function session(signal?: AbortSignal): Promise<SessionInfo> {
  const now = localNow()
  const user = await currentUser()
  let staff: Staff | null = null
  if (user) {
    try {
      const me = await get<EmployeeDto>('/auth/me', signal) // 401 if this Firebase user isn't linked to an employee
      staff = {
        staff_id: me.employeeId,
        username: me.email,
        name: m.fullName(me),
        first_name: me.firstName,
        role: m.roleLabel(me.role),
      }
    } catch (e) {
      if (!(e instanceof ApiError) || e.status !== 401) throw e
    }
  }
  currentStaff = staff
  const counts = staff ? await get<VehicleCountsDto>('/vehicles/counts', signal) : null
  const hour = new Date().getHours()
  return {
    staff,
    today: now.slice(0, 10),
    now,
    tz: tzName(),
    lot_open: hour >= 9 && hour < 19,
    lot: counts ? m.lotSummary(counts) : { name: 'Highline Motors', city: 'Northridge, California', total: 0, available: 0, reserved: 0, sold: 0 },
    demo_login: null,
  }
}

// ---------- dashboard ----------

async function dashboard(signal?: AbortSignal): Promise<Dashboard> {
  const d = await get<DashboardDto>('/dashboard', signal)
  const activity = [
    ...d.recentSales.map((s) => ({
      occurred_at: `${s.saleDate}T00:00:00`,
      title: `Sold ${s.vehicleName}`,
      detail: `${s.customerName} · $${Math.round(s.dealPrice).toLocaleString('en-US')} · sale #${s.saleId}`,
    })),
    ...d.recentLeads.map((l) => ({
      occurred_at: `${l.leadDate}T00:00:00`,
      title: `Lead ${m.pretty(l.leadStatus).toLowerCase()}: ${l.customerName}`,
      detail: `Lead #${l.leadId} · ${m.customerCode(l.customerId)}`,
    })),
  ].sort((a, b) => (a.occurred_at < b.occurred_at ? 1 : -1))

  return {
    stats: {
      available: d.vehicleCounts.AVAILABLE,
      total: d.vehicleCounts.TOTAL,
      active_leads: d.activeLeads,
      new_leads_week: d.newLeadsThisWeek,
      appointments_today: d.appointmentsToday,
      appointments_upcoming: d.appointmentsUpcoming,
      sales_month: d.salesThisMonth,
      sales_week: d.salesThisWeek,
    },
    lot: m.lotSummary(d.vehicleCounts),
    target: { goal: Math.max(1, d.monthlySalesTarget), done: d.salesThisMonth },
    activity,
    test_drives: d.upcomingTestDrives.map((t) => ({
      appointment_id: t.appointmentId,
      starts_at: m.startsAt(t),
      customer_id: t.customerId,
      customer_name: t.customerName,
      vehicle_id: null,
      vehicle_name: `${t.date} · with ${t.salespersonName}${t.route ? ` · ${t.route}` : ''}`,
    })),
  }
}

// ---------- vehicles ----------

async function vehicleList(q: URLSearchParams, signal?: AbortSignal): Promise<VehicleList> {
  const page = Math.max(1, Number(q.get('page')) || 1)
  const pageSize = Math.max(1, Number(q.get('page_size')) || 25)
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
  const status = q.get('status') ? m.vehicleStatusToBackend(q.get('status')!) : undefined
  if (status) params.set('status', status)
  if (q.get('q')) params.set('search', q.get('q')!)

  const [{ data, headers }, counts] = await Promise.all([
    backend<VehicleSummaryDto[]>(`/vehicles?${params}`, { signal }),
    get<VehicleCountsDto>('/vehicles/counts', signal),
  ])
  return {
    items: data.map(m.vehicleRow),
    total: Number(headers.get('X-Total-Count') ?? data.length),
    page,
    page_size: pageSize,
    counts: { all: counts.TOTAL, Available: counts.AVAILABLE, Reserved: counts.RESERVED, Sold: counts.SOLD, 'In service': counts.IN_SERVICE },
  }
}

async function vehicleDetail(vin: string, signal?: AbortSignal): Promise<VehicleDetail> {
  const v = await get<VehicleDto>(`/vehicles/${encodeURIComponent(vin)}`, signal)
  const [leads, deals, staff] = await Promise.all([
    get<LeadDto[]>(`/leads?vin=${encodeURIComponent(vin)}`, signal),
    get<DealDto[]>(`/deals?vin=${encodeURIComponent(vin)}`, signal),
    employees(signal),
  ])
  const accepted = deals.find((d) => d.status === 'ACCEPTED' && d.saleId)
  const saleLead = accepted ? leads.find((l) => l.leadId === accepted.leadId) : undefined
  const openLeads = leads.filter((l) => l.leadStatus !== 'CLOSED')
  const people = await customersById([...openLeads.map((l) => l.customerId), ...(saleLead ? [saleLead.customerId] : [])], signal)

  const history = [...v.vehicleHistory]
    .sort((a, b) => (a.dateEntered < b.dateEntered ? 1 : -1))
    .map((h) => ({ event_id: h.vehicleHistoryId, event_date: h.dateEntered, title: h.serviceMsg, detail: `${h.mileage.toLocaleString('en-US')} mi` }))
  if (accepted?.saleDate) history.unshift({ event_id: -1, event_date: accepted.saleDate, title: 'Sold', detail: `Sale #${accepted.saleId}` })

  return {
    vehicle: {
      ...m.vehicleRow(v),
      mileage: v.mileage,
      transmission: m.pretty(v.transmission),
      drivetrain: v.drivetrain,
      fuel: m.pretty(v.fuel),
      horsepower: v.horsepower,
    },
    history,
    interest: openLeads.map((l) => ({
      lead_id: l.leadId,
      code: `LD-${l.leadId}`,
      stage: m.leadStage(l, deals),
      created_at: l.leadDate,
      last_contact: l.leadDate,
      next_appointment: null,
      customer_id: l.customerId,
      customer_name: m.customerName(people.get(l.customerId), l.customerId),
      assigned_to: employeeName(staff, l.salespersonId),
    })),
    sale:
      accepted && saleLead
        ? {
            sale_id: accepted.saleId!,
            code: `S-${accepted.saleId}`,
            sale_price: Number(accepted.dealPrice),
            sale_date: accepted.saleDate ?? '',
            customer_id: saleLead.customerId,
            customer_name: m.customerName(people.get(saleLead.customerId), saleLead.customerId),
          }
        : null,
  }
}

async function updateVehicle(vin: string, body: Record<string, unknown>) {
  const before = await get<VehicleDto>(`/vehicles/${encodeURIComponent(vin)}`)
  const patch: Record<string, unknown> = {}
  if (body.price !== undefined && Number(body.price) !== Number(before.price)) patch.price = body.price
  if (body.mileage !== undefined && Number(body.mileage) !== before.mileage) patch.mileage = body.mileage
  if (body.color !== undefined && body.color !== before.paintColor) patch.paintColor = body.color
  const status = typeof body.status === 'string' ? m.vehicleStatusToBackend(body.status) : undefined
  if (status && status !== before.vehicleStatus) patch.vehicleStatus = status
  if (Object.keys(patch).length) await backend(`/vehicles/${encodeURIComponent(vin)}`, { method: 'PATCH', body: patch })
  return { changed: Object.keys(patch) }
}

// ---------- customers ----------

async function customerList(q: URLSearchParams, signal?: AbortSignal): Promise<{ items: CustomerRow[] }> {
  const search = q.get('q')
  const list = await get<CustomerDto[]>(`/customers?limit=50${search ? `&search=${encodeURIComponent(search)}` : ''}`, signal)
  return {
    items: list.map((c) => ({
      customer_id: c.customerId,
      code: m.customerCode(c.customerId),
      name: m.fullName(c),
      email: c.email,
      phone: m.phone(c.phoneNumbers[0]),
      status: 'Active',
      customer_since: '',
      assigned_to: null,
      active_leads: null,
      next_appointment: null,
    })),
  }
}

async function createCustomer(body: Record<string, unknown>) {
  const digits = m.phoneDigits(String(body.phone ?? ''))
  if (digits && digits.length !== 10) throw new ApiError(400, 'Phone numbers need exactly 10 digits, like (818) 555-0100.')
  const { data } = await backend<CustomerDto>('/customers', {
    method: 'POST',
    body: {
      firstName: String(body.first_name ?? '').trim(),
      lastName: String(body.last_name ?? '').trim(),
      email: String(body.email ?? '').trim(),
      phoneNumbers: digits ? [digits] : [],
    },
  })
  return { customer_id: data.customerId, code: m.customerCode(data.customerId) }
}

async function customerProfile(id: number, signal?: AbortSignal): Promise<CustomerProfile> {
  const c = await get<CustomerDto>(`/customers/${id}`, signal)
  const [leads, deals, sales, appts, staff] = await Promise.all([
    get<LeadDto[]>(`/leads?customerId=${id}`, signal),
    get<DealDto[]>(`/deals?customerId=${id}`, signal),
    get<SaleDto[]>(`/sales?customerId=${id}`, signal),
    get<AppointmentDto[]>(`/appointments?customerId=${id}`, signal),
    employees(signal),
  ])
  const now = localNow()
  const openLeads = leads.filter((l) => l.leadStatus !== 'CLOSED')
  const interestVins = unique(openLeads.flatMap((l) => l.interestedVins))
  const apptVins = appts.map((a) => a.vin ?? m.splitNote(a.note).vin)
  const cars = await vehiclesByVin([...interestVins, ...sales.map((s) => s.vin), ...leads.map((l) => l.interestedVins[0]), ...apptVins], signal)
  const carName = (vin: string | null | undefined) => {
    const v = vin ? cars.get(vin) : undefined
    return v ? m.vehicleName(v) : vin ? `VIN ${vin}` : ''
  }

  const latestLead = [...leads].sort((a, b) => (a.leadDate < b.leadDate ? 1 : -1))[0]
  const firstSeen = [...leads.map((l) => l.leadDate), ...appts.map((a) => a.date)].sort()[0] ?? now.slice(0, 10)
  const note = readNote(id)

  return {
    customer: {
      customer_id: c.customerId,
      code: m.customerCode(c.customerId),
      name: m.fullName(c),
      first_name: c.firstName,
      last_name: c.lastName,
      email: c.email,
      phone: m.phone(c.phoneNumbers[0]),
      street: '',
      city: '',
      state: '',
      zip: '',
      preferred_contact: c.phoneNumbers.length ? 'Phone or email' : 'Email',
      budget_min: null,
      budget_max: null,
      status: 'Active',
      customer_since: firstSeen,
      latest_note: note?.note ?? null,
      note_at: note?.at ?? null,
      note_by: note?.by ?? null,
      assigned_to: latestLead ? employeeName(staff, latestLead.salespersonId) : null,
    },
    interests: interestVins
      .map((vin) => cars.get(vin))
      .filter((v): v is VehicleDto => Boolean(v))
      .map((v) => ({
        vehicle_id: v.vin,
        name: m.vehicleName(v),
        price: Number(v.price),
        status: m.vehicleStatus(v.vehicleStatus),
        body_style: m.bodyStyle(v.bodyType),
        color: v.paintColor,
      })),
    leads: leads.map((l) => ({
      lead_id: l.leadId,
      code: `LD-${l.leadId}`,
      stage: m.leadStage(l, deals),
      created_at: l.leadDate,
      last_contact: l.leadDate,
      vehicle_id: l.interestedVins[0] ?? null,
      vehicle_name: l.interestedVins.length > 1 ? `${carName(l.interestedVins[0])} +${l.interestedVins.length - 1} more` : carName(l.interestedVins[0]),
    })),
    appointments: [...appts]
      .sort((a, b) => (m.startsAt(a) < m.startsAt(b) ? 1 : -1))
      .map((a) => {
        const { vin, text } = m.splitNote(a.note)
        const carVin = a.vin ?? vin
        return {
          appointment_id: a.appointmentId,
          starts_at: m.startsAt(a),
          duration_min: m.appointmentMinutes(a),
          kind: m.appointmentKind(a),
          status: m.appointmentStatus(a, now),
          notes: a.issue ? `${a.issue}${text ? ` · ${text}` : ''}` : text || null,
          vehicle_id: carVin,
          vehicle_name: carVin ? carName(carVin) : null,
          advisor: employeeName(staff, a.salespersonId) ?? 'Service desk',
        }
      }),
    sales: sales.map((s) => {
      const deal = deals.find((d) => d.dealId === s.dealId)
      return {
        sale_id: s.saleId,
        code: `S-${s.saleId}`,
        vehicle_id: s.vin,
        vehicle_label: carName(s.vin),
        sale_price: Number(deal?.dealPrice ?? 0),
        sale_date: s.saleDate ?? '',
        status: 'Completed' as const,
      }
    }),
  }
}

function saveNote(id: number, body: Record<string, unknown>) {
  const saved: SavedNote = { note: String(body.note ?? ''), at: localNow(), by: currentStaff?.name ?? null }
  try {
    localStorage.setItem(NOTE_KEY(id), JSON.stringify(saved))
  } catch {
    throw new ApiError(0, "This browser won't let the app save notes.")
  }
  return { ok: true }
}

// ---------- lookups for the dialogs (search instead of loading 20,000 customers) ----------

async function lookups(q: URLSearchParams, signal?: AbortSignal): Promise<Lookups> {
  const cq = q.get('cq') ?? ''
  const vq = q.get('vq') ?? ''
  const cid = Number(q.get('cid')) || null
  const vin = q.get('vin')
  const [staff, customers, picked, vehicles, pickedCar] = await Promise.all([
    employees(signal),
    get<CustomerDto[]>(`/customers?limit=20${cq ? `&search=${encodeURIComponent(cq)}` : ''}`, signal),
    cid ? get<CustomerDto>(`/customers/${cid}`, signal).catch(() => null) : Promise.resolve(null),
    get<VehicleSummaryDto[]>(`/vehicles?status=AVAILABLE&page=1&pageSize=20${vq ? `&search=${encodeURIComponent(vq)}` : ''}`, signal),
    vin ? get<VehicleDto>(`/vehicles/${encodeURIComponent(vin)}`, signal).catch(() => null) : Promise.resolve(null),
  ])
  const allCustomers = picked && !customers.some((c) => c.customerId === picked.customerId) ? [picked, ...customers] : customers
  const allVehicles = pickedCar && !vehicles.some((v) => v.vin === pickedCar.vin) ? [pickedCar, ...vehicles] : vehicles
  return {
    customers: allCustomers.map((c) => ({ id: c.customerId, name: m.fullName(c), code: m.customerCode(c.customerId) })),
    vehicles: allVehicles.map((v) => ({ id: v.vin, name: m.vehicleName(v), stock_no: m.stockNo(v.vin), price: Number(v.price), status: m.vehicleStatus(v.vehicleStatus) })),
    // test drives need a salesperson (the salesperson table), so only they can be picked
    staff: staff.filter((e) => e.role === 'SALESPERSON').map((e) => ({ id: e.employeeId, name: m.fullName(e), role: m.roleLabel(e.role) })),
  }
}

/** Customers who have a PENDING deal on this car: closing one of those deals is how a sale happens. */
async function pendingBuyers(vin: string, signal?: AbortSignal): Promise<{ items: PendingBuyer[] }> {
  const deals = await get<DealDto[]>(`/deals?vin=${encodeURIComponent(vin)}&status=PENDING`, signal)
  if (deals.length === 0) return { items: [] }
  const leads = await get<LeadDto[]>(`/leads?vin=${encodeURIComponent(vin)}`, signal)
  const people = await customersById(leads.map((l) => l.customerId), signal)
  return {
    items: deals.flatMap((d) => {
      const lead = leads.find((l) => l.leadId === d.leadId)
      if (!lead) return []
      return [{ deal_id: d.dealId, customer_id: lead.customerId, name: m.customerName(people.get(lead.customerId), lead.customerId), code: m.customerCode(lead.customerId), deal_price: Number(d.dealPrice) }]
    }),
  }
}

/** "Create sale" = close the PENDING deal. The backend's Observer pattern then closes the lead,
 *  marks the car SOLD and writes the sale + commission rows. */
async function createSale(body: Record<string, unknown>) {
  const dealId = Number(body.deal_id)
  if (!dealId) throw new ApiError(400, 'Choose the buyer.')
  const { data } = await backend<DealDto>(`/deals/${dealId}/close`, { method: 'PATCH' })
  return { code: data.saleId ? `S-${data.saleId}` : `deal #${data.dealId}` }
}

// ---------- appointments ----------

async function appointmentWeek(start: string, signal?: AbortSignal) {
  const end = addDays(start, 6)
  const list = await get<AppointmentDto[]>(`/appointments?from=${start}&to=${end}`, signal)
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i)).map((date) => ({ date, count: list.filter((a) => a.date === date).length }))
  return { days }
}

async function appointmentDay(day: string, signal?: AbortSignal): Promise<{ items: Appointment[] }> {
  const list = await get<AppointmentDto[]>(`/appointments?from=${day}&to=${day}`, signal)
  const [people, staff, cars] = await Promise.all([
    customersById(list.map((a) => a.customerId), signal),
    employees(signal),
    vehiclesByVin(list.map((a) => a.vin ?? m.splitNote(a.note).vin), signal),
  ])
  const now = localNow()
  return {
    items: list.map((a) => {
      const { vin, text } = m.splitNote(a.note)
      const carVin = a.vin ?? vin
      const car = carVin ? cars.get(carVin) : undefined
      return {
        appointment_id: a.appointmentId,
        starts_at: m.startsAt(a),
        duration_min: m.appointmentMinutes(a),
        kind: m.appointmentKind(a),
        status: m.appointmentStatus(a, now),
        notes: [a.issue, text, a.route ? `Route: ${a.route}` : ''].filter(Boolean).join(' · '),
        customer_id: a.customerId,
        customer_name: m.customerName(people.get(a.customerId), a.customerId),
        vehicle_id: carVin,
        vehicle_name: car ? m.vehicleName(car) : carVin ? `VIN ${carVin}` : null,
        bay: null,
        advisor_id: a.salespersonId ?? 0,
        advisor: employeeName(staff, a.salespersonId) ?? 'Service desk',
      }
    }),
  }
}

async function createAppointment(body: Record<string, unknown>) {
  const [date, time] = String(body.starts_at ?? '').split('T')
  const vin = body.vehicle_id ? String(body.vehicle_id) : null
  const notes = String(body.notes ?? '')
  const testDrive = body.kind === 'Test drive'
  if (!testDrive && !vin) throw new ApiError(400, 'Choose the vehicle that needs service.')
  const { data } = await backend<AppointmentDto>('/appointments', {
    method: 'POST',
    body: testDrive
      ? { type: 'TEST_DRIVE', customerId: body.customer_id, date, time, salespersonId: body.advisor_id, note: m.tagNote(vin, notes) || null }
      : { type: 'SERVICE', customerId: body.customer_id, date, time, vin, issue: notes.trim() || 'General service', note: null },
  })
  return { appointment_id: data.appointmentId }
}

const STATUS_TO_BACKEND: Record<string, AppointmentDto['status']> = {
  Scheduled: 'SCHEDULED',
  Completed: 'COMPLETED',
  Cancelled: 'CANCELLED',
  'No show': 'NO_SHOW',
}

async function updateAppointment(id: number, body: Record<string, unknown>) {
  const patch: Record<string, unknown> = {}
  if (body.starts_at) {
    const [date, time] = String(body.starts_at).split('T')
    patch.date = date
    patch.time = time
  }
  if (body.status) {
    const appt = await get<AppointmentDto>(`/appointments/${id}`)
    if (appt.appointmentType === 'TEST_DRIVE') {
      throw new ApiError(400, "Test drives don't have a status column in the database yet, so they can't be completed or cancelled here.")
    }
    patch.status = STATUS_TO_BACKEND[String(body.status)]
  }
  await backend(`/appointments/${id}`, { method: 'PATCH', body: patch })
  return { ok: true }
}

// ---------- the router: page path → handler ----------

export async function handle(path: string, init?: RequestInit): Promise<unknown> {
  const method = (init?.method ?? 'GET').toUpperCase()
  const [pathname, search = ''] = path.split('?')
  const q = new URLSearchParams(search)
  const body = (init?.body ?? {}) as Record<string, unknown>
  const signal = init?.signal
  let match: RegExpMatchArray | null

  if (method === 'GET' && pathname === '/session') return session(signal)
  if (method === 'GET' && pathname === '/dashboard') return dashboard(signal)

  if (method === 'GET' && pathname === '/vehicles') return vehicleList(q, signal)
  if ((match = pathname.match(/^\/vehicles\/([^/]+)\/buyers$/)) && method === 'GET') return pendingBuyers(decodeURIComponent(match[1]), signal)
  if ((match = pathname.match(/^\/vehicles\/([^/]+)$/))) {
    const vin = decodeURIComponent(match[1])
    if (method === 'GET') return vehicleDetail(vin, signal)
    if (method === 'PATCH') return updateVehicle(vin, body)
  }

  if (pathname === '/customers' && method === 'GET') return customerList(q, signal)
  if (pathname === '/customers' && method === 'POST') return createCustomer(body)
  if ((match = pathname.match(/^\/customers\/(\d+)\/note$/)) && method === 'PUT') return saveNote(Number(match[1]), body)
  if ((match = pathname.match(/^\/customers\/(\d+)$/)) && method === 'GET') return customerProfile(Number(match[1]), signal)

  if (pathname === '/lookups' && method === 'GET') return lookups(q, signal)
  if (pathname === '/sales' && method === 'POST') return createSale(body)

  if (pathname === '/appointments/week' && method === 'GET') return appointmentWeek(q.get('start') ?? localNow().slice(0, 10), signal)
  if (pathname === '/appointments' && method === 'GET') return appointmentDay(q.get('day') ?? localNow().slice(0, 10), signal)
  if (pathname === '/appointments' && method === 'POST') return createAppointment(body)
  if ((match = pathname.match(/^\/appointments\/(\d+)$/)) && method === 'PATCH') return updateAppointment(Number(match[1]), body)

  throw new ApiError(404, `The front end asked for ${method} ${path}, which isn't connected to the backend.`)
}
