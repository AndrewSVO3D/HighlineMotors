// Small translators: backend values (UPPER_CASE enums, camelCase fields) → what Sofiia's pages expect.
import type { AppointmentKind, AppointmentStatus, BodyStyle, LeadStage, LotSummary, VehicleRow, VehicleStatus } from '@/lib/types'
import type { AppointmentDto, BackendVehicleStatus, CustomerDto, DealDto, EmployeeDto, LeadDto, VehicleCountsDto, VehicleSummaryDto } from './dtos'

// ---------- Vehicles ----------

const STATUS_TO_UI: Record<BackendVehicleStatus, VehicleStatus> = {
  AVAILABLE: 'Available',
  RESERVED: 'Reserved',
  SOLD: 'Sold',
  IN_SERVICE: 'In service',
}

export const vehicleStatus = (s: BackendVehicleStatus): VehicleStatus => STATUS_TO_UI[s] ?? 'Available'

export function vehicleStatusToBackend(s: string): BackendVehicleStatus | undefined {
  return (Object.keys(STATUS_TO_UI) as BackendVehicleStatus[]).find((k) => STATUS_TO_UI[k] === s)
}

// the pixel art only has three car shapes
export function bodyStyle(bodyType: string): BodyStyle {
  if (bodyType === 'SUV') return 'SUV'
  if (bodyType === 'TRUCK') return 'Truck'
  return 'Sedan'
}

/** "SINGLE_MOTOR" → "Single motor" */
export function pretty(value: string | null | undefined): string {
  if (!value) return ''
  const words = value.toLowerCase().replace(/_/g, ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

// the database has no stock numbers, so show the last 6 characters of the VIN (how dealers usually do it)
export const stockNo = (vin: string) => `#${vin.slice(-6).toUpperCase()}`

export const vehicleName = (v: { modelYear: number; make: string; model: string; trim?: string }) =>
  `${v.modelYear} ${v.make} ${v.model}${v.trim ? ` ${v.trim}` : ''}`

export function vehicleRow(v: VehicleSummaryDto): VehicleRow {
  return {
    vehicle_id: v.vin,
    stock_no: stockNo(v.vin),
    vin: v.vin,
    year: v.modelYear,
    make: v.make,
    model: v.model,
    trim_level: v.trim,
    body_style: bodyStyle(v.bodyType),
    color: v.paintColor,
    price: Number(v.price),
    status: vehicleStatus(v.vehicleStatus),
  }
}

export function lotSummary(c: VehicleCountsDto): LotSummary {
  return {
    name: 'Highline Motors',
    city: 'Northridge, California',
    total: c.TOTAL,
    available: c.AVAILABLE,
    reserved: c.RESERVED,
    sold: c.SOLD,
  }
}

// ---------- People ----------

export const fullName = (p: { firstName: string; lastName: string }) => `${p.firstName} ${p.lastName}`

export const customerCode = (id: number) => `CU-${String(id).padStart(5, '0')}`

/** "8185551234" → "(818) 555-1234" */
export function phone(raw: string | undefined): string {
  if (!raw) return ''
  const d = raw.replace(/\D/g, '')
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : raw
}

/** What the database accepts: exactly 10 digits. */
export function phoneDigits(raw: string): string {
  const d = raw.replace(/\D/g, '')
  return d.length === 11 && d.startsWith('1') ? d.slice(1) : d
}

export const roleLabel = (r: EmployeeDto['role']) => pretty(r)

export function customerName(c: CustomerDto | undefined, id: number) {
  return c ? fullName(c) : `Customer ${customerCode(id)}`
}

// ---------- Leads ----------

/** A CLOSED lead is "Won" if one of its deals was accepted, otherwise "Lost". */
export function leadStage(lead: LeadDto, deals: DealDto[]): LeadStage {
  switch (lead.leadStatus) {
    case 'NEW':
      return 'New'
    case 'CONTACTED':
      return 'Contacted'
    case 'TEST_DRIVE':
      return 'Scheduled'
    case 'NEGOTIATING':
      return 'Negotiating'
    default:
      return deals.some((d) => d.leadId === lead.leadId && d.status === 'ACCEPTED') ? 'Won' : 'Lost'
  }
}

// ---------- Appointments ----------
// The test_drive table has no VIN column, so the front end saves the car in the note as "[VIN ...] note".

const VIN_TAG = /^\[VIN ([A-HJ-NPR-Z0-9]{17})\]\s*/i

export function splitNote(note: string | null): { vin: string | null; text: string } {
  if (!note) return { vin: null, text: '' }
  const m = note.match(VIN_TAG)
  return m ? { vin: m[1].toUpperCase(), text: note.slice(m[0].length) } : { vin: null, text: note }
}

export const tagNote = (vin: string | null, text: string) => (vin ? `[VIN ${vin}] ${text}`.trim() : text.trim())

export const startsAt = (a: { date: string; time: string }) => `${a.date}T${a.time.slice(0, 5)}:00`

export const appointmentKind = (a: AppointmentDto): AppointmentKind => (a.appointmentType === 'TEST_DRIVE' ? 'Test drive' : 'Service')

export const appointmentMinutes = (a: AppointmentDto) => (a.appointmentType === 'TEST_DRIVE' ? 30 : 60)

/** Service visits store a status. Test drives don't, so they count as done once their time has passed. */
export function appointmentStatus(a: AppointmentDto, now: string): AppointmentStatus {
  switch (a.status) {
    case 'COMPLETED':
      return 'Completed'
    case 'CANCELLED':
      return 'Cancelled'
    case 'NO_SHOW':
      return 'No show'
    case 'SCHEDULED':
      return 'Scheduled'
    default:
      return startsAt(a) < now ? 'Completed' : 'Scheduled'
  }
}
