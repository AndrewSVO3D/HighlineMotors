import type { ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppShell } from '@/components/layout/app-shell'
import { ErrorNotice } from '@/components/retro/states'
import { useSession } from '@/lib/session'
import AppointmentsPage from '@/pages/appointments'
import CustomerProfilePage from '@/pages/customer-profile'
import CustomersPage from '@/pages/customers'
import DashboardPage from '@/pages/dashboard'
import InventoryPage from '@/pages/inventory'
import LoginPage from '@/pages/login'
import NotFoundPage from '@/pages/not-found'
import VehicleDetailsPage, { VehicleDetailsIndex } from '@/pages/vehicle-details'

function Booting() {
  const { error, refresh } = useSession()
  return (
    <div className="flex min-h-svh items-center justify-center bg-night p-6">
      {error ? (
        <ErrorNotice className="max-w-md" message={error} onRetry={() => void refresh()} />
      ) : (
        <p className="animate-pulse font-screen text-sm tracking-[0.3em] text-gold">LOADING LOT…</p>
      )}
    </div>
  )
}

function RequireStaff({ children, crumb }: { children: ReactNode; crumb?: string }) {
  const { session } = useSession()
  const location = useLocation()
  if (!session) return <Booting />
  if (!session.staff) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <AppShell crumb={crumb}>{children}</AppShell>
}

export default function App() {
  const { session } = useSession()
  return (
    <Routes>
      <Route path="/" element={!session ? <Booting /> : <Navigate to={session.staff ? '/dashboard' : '/login'} replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/dashboard" element={<RequireStaff crumb="Command center"><DashboardPage /></RequireStaff>} />
      <Route path="/inventory" element={<RequireStaff crumb="Inventory"><InventoryPage /></RequireStaff>} />
      <Route path="/vehicles" element={<RequireStaff crumb="Vehicle details"><VehicleDetailsIndex /></RequireStaff>} />
      <Route path="/vehicles/:id" element={<RequireStaff crumb="Vehicle details"><VehicleDetailsPage /></RequireStaff>} />
      <Route path="/customers" element={<RequireStaff crumb="Customers"><CustomersPage /></RequireStaff>} />
      <Route path="/customers/:id" element={<RequireStaff crumb="Customer profile"><CustomerProfilePage /></RequireStaff>} />
      <Route path="/appointments" element={<RequireStaff crumb="Appointments"><AppointmentsPage /></RequireStaff>} />
      <Route path="*" element={<RequireStaff><NotFoundPage /></RequireStaff>} />
    </Routes>
  )
}
