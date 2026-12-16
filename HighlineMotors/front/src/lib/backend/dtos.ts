// The JSON the ASP.NET backend sends back. Each type mirrors a C# record in back/dtos/.
// ASP.NET turns PascalCase property names into camelCase JSON (ModelYear → modelYear).

export type BackendVehicleStatus = 'AVAILABLE' | 'IN_SERVICE' | 'RESERVED' | 'SOLD'

// VehicleSummaryResponse.cs
export type VehicleSummaryDto = {
  vin: string
  modelYear: number
  make: string
  model: string
  trim: string
  paintColor: string
  mileage: number
  price: number
  bodyType: string
  vehicleStatus: BackendVehicleStatus
}

// VehicleHistoryResponse.cs
export type VehicleHistoryDto = { vehicleHistoryId: number; mileage: number; serviceMsg: string; dateEntered: string }

// VehicleResponse.cs
export type VehicleDto = VehicleSummaryDto & {
  cylinders: number
  horsepower: number
  torque: number
  gears: number
  seats: number
  mpg: number
  drivetrain: string
  transmission: string
  engineLayout: string
  fuel: string
  roofType: string
  vehicleHistory: VehicleHistoryDto[]
}

// GET api/vehicles/counts
export type VehicleCountsDto = Record<BackendVehicleStatus | 'TOTAL', number>

// GetCustomerResponse.cs
export type CustomerDto = { customerId: number; firstName: string; lastName: string; email: string; phoneNumbers: string[] }

// GetEmployeeResponse.cs
export type EmployeeDto = {
  employeeId: number
  firstName: string
  lastName: string
  email: string
  phoneNumbers: string[]
  role: 'EMPLOYEE' | 'MANAGER' | 'SALESPERSON'
  department: string | null
  commissionRate: number | null
  salesTarget: number | null
}

// GetLeadResponse.cs
export type LeadDto = {
  leadId: number
  customerId: number
  salespersonId: number
  leadDate: string
  leadStatus: 'NEW' | 'CONTACTED' | 'TEST_DRIVE' | 'NEGOTIATING' | 'CLOSED'
  interestedVins: string[]
}

// GetDealResponse.cs
export type DealDto = {
  dealId: number
  leadId: number
  vin: string
  dealPrice: number
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED'
  tradeVin: string | null
  tradeInValue: number | null
  saleId: number | null
  saleDate: string | null
  tax: number | null
  commissionAmount: number | null
}

// GetSaleResponse.cs
export type SaleDto = { saleId: number; dealId: number; salespersonId: number; saleDate: string | null; vin: string; tax: number | null }

// GetAppointmentResponse.cs
export type AppointmentDto = {
  appointmentId: number
  appointmentType: 'TEST_DRIVE' | 'SERVICE'
  customerId: number
  date: string // "2026-12-08"
  time: string // "14:00:00"
  note: string | null
  salespersonId: number | null
  route: string | null
  vin: string | null
  issue: string | null
  status: 'SCHEDULED' | 'COMPLETED' | 'NO_SHOW' | 'CANCELLED' | null
  serviceTypeIds: number[] | null
}

// DashboardResponse.cs
export type DashboardDto = {
  today: string
  vehicleCounts: VehicleCountsDto
  activeLeads: number
  newLeadsThisWeek: number
  appointmentsToday: number
  appointmentsUpcoming: number
  salesThisMonth: number
  salesThisWeek: number
  monthlySalesTarget: number
  recentSales: { saleId: number; saleDate: string; vin: string; vehicleName: string; dealPrice: number; customerId: number; customerName: string }[]
  recentLeads: { leadId: number; leadDate: string; leadStatus: LeadDto['leadStatus']; customerId: number; customerName: string }[]
  upcomingTestDrives: { appointmentId: number; date: string; time: string; route: string | null; customerId: number; customerName: string; salespersonName: string }[]
}
