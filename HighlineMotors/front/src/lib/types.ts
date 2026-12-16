export type VehicleStatus = 'Available' | 'Reserved' | 'Sold' | 'In service'
export type BodyStyle = 'Sedan' | 'SUV' | 'Truck'
export type LeadStage = 'New' | 'Contacted' | 'Scheduled' | 'Negotiating' | 'Won' | 'Lost'
export type AppointmentKind = 'Test drive' | 'Service'
export type AppointmentStatus = 'Scheduled' | 'Completed' | 'Cancelled' | 'No show'

export type Staff = {
  staff_id: number
  username: string
  name: string
  first_name: string
  role: string
}

export type LotSummary = {
  name: string
  city: string
  total: number
  available: number
  reserved: number
  sold: number
}

export type SessionInfo = {
  staff: Staff | null
  today: string
  now: string
  tz: string
  lot_open: boolean
  lot: LotSummary
  demo_login: { username: string; password: string } | null
}

// vehicle_id is the VIN: the backend's key for a vehicle
export type VehicleRow = {
  vehicle_id: string
  stock_no: string
  vin: string
  year: number
  make: string
  model: string
  trim_level: string
  body_style: BodyStyle
  color: string
  price: number
  status: VehicleStatus
}

export type Vehicle = VehicleRow & {
  mileage: number
  transmission: string
  drivetrain: string
  fuel: string
  horsepower: number
}

export type VehicleList = {
  items: VehicleRow[]
  total: number
  page: number
  page_size: number
  counts: { all: number; Available: number; Reserved: number; Sold: number; 'In service': number }
}

export type VehicleDetail = {
  vehicle: Vehicle
  history: { event_id: number; event_date: string; title: string; detail: string }[]
  interest: {
    lead_id: number
    code: string
    stage: LeadStage
    created_at: string
    last_contact: string
    next_appointment: string | null
    customer_id: number
    customer_name: string
    assigned_to: string | null
  }[]
  sale: {
    sale_id: number
    code: string
    sale_price: number
    sale_date: string
    customer_id: number
    customer_name: string
  } | null
}

export type Dashboard = {
  stats: {
    available: number
    total: number
    active_leads: number
    new_leads_week: number
    appointments_today: number
    appointments_upcoming: number
    sales_month: number
    sales_week: number
  }
  lot: LotSummary
  target: { goal: number; done: number }
  activity: { occurred_at: string; title: string; detail: string }[]
  test_drives: {
    appointment_id: number
    starts_at: string
    customer_id: number
    customer_name: string
    vehicle_id: string | null
    vehicle_name: string
  }[]
}

export type CustomerRow = {
  customer_id: number
  code: string
  name: string
  email: string
  phone: string
  status: 'Active' | 'Inactive'
  customer_since: string
  assigned_to: string | null
  active_leads: number | null
  next_appointment: string | null
}

export type CustomerProfile = {
  customer: {
    customer_id: number
    code: string
    name: string
    first_name: string
    last_name: string
    email: string
    phone: string
    street: string
    city: string
    state: string
    zip: string
    preferred_contact: string
    budget_min: number | null
    budget_max: number | null
    status: 'Active' | 'Inactive'
    customer_since: string
    latest_note: string | null
    note_at: string | null
    note_by: string | null
    assigned_to: string | null
  }
  interests: {
    vehicle_id: string
    name: string
    price: number
    status: VehicleStatus
    body_style: BodyStyle
    color: string
  }[]
  leads: {
    lead_id: number
    code: string
    stage: LeadStage
    created_at: string
    last_contact: string
    vehicle_id: string | null
    vehicle_name: string
  }[]
  appointments: {
    appointment_id: number
    starts_at: string
    duration_min: number
    kind: AppointmentKind
    status: AppointmentStatus
    notes: string | null
    vehicle_id: string | null
    vehicle_name: string | null
    advisor: string
  }[]
  sales: {
    sale_id: number
    code: string
    vehicle_id: string | null
    vehicle_label: string
    sale_price: number
    sale_date: string
    status: 'Completed' | 'Pending'
  }[]
}

export type Appointment = {
  appointment_id: number
  starts_at: string
  duration_min: number
  kind: AppointmentKind
  status: AppointmentStatus
  notes: string
  customer_id: number
  customer_name: string
  vehicle_id: string | null
  vehicle_name: string | null
  bay: string | null
  advisor_id: number
  advisor: string
}

// customers with an open (PENDING) deal on a vehicle: the buyers the Create sale dialog can pick
export type PendingBuyer = { deal_id: number; customer_id: number; name: string; code: string; deal_price: number }

export type Lookups = {
  customers: { id: number; name: string; code: string }[]
  vehicles: { id: string; name: string; stock_no: string; price: number; status: VehicleStatus }[]
  staff: { id: number; name: string; role: string }[]
}
