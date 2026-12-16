import { useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { MenuIcon } from 'lucide-react'
import { toast } from 'sonner'
import { PixelIcon, type PixelIconName } from '@/components/pixel/icons'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { errorMessage } from '@/lib/api'
import { topBarDate } from '@/lib/format'
import { lastVehicleId } from '@/lib/recent'
import { useSession } from '@/lib/session'
import { cn } from '@/lib/utils'

type NavItem = { label: string; icon: PixelIconName; to: string; match: (path: string) => boolean }

function navItems(): NavItem[] {
  const vehicleId = lastVehicleId()
  return [
    { label: 'Dashboard', icon: 'dashboard', to: '/dashboard', match: (p) => p.startsWith('/dashboard') },
    { label: 'Inventory', icon: 'inventory', to: '/inventory', match: (p) => p.startsWith('/inventory') },
    { label: 'Vehicle details', icon: 'vehicle', to: vehicleId ? `/vehicles/${vehicleId}` : '/vehicles', match: (p) => p.startsWith('/vehicles') },
    { label: 'Customers', icon: 'customers', to: '/customers', match: (p) => p.startsWith('/customers') },
    { label: 'Appointments', icon: 'appointments', to: '/appointments', match: (p) => p.startsWith('/appointments') },
  ]
}

function Brand() {
  return (
    <div>
      <Link to="/" className="font-screen text-2xl tracking-[0.25em] text-gold">
        H/M
      </Link>
      <div className="mt-3 font-pixel text-[13px] tracking-[0.08em] text-white uppercase">Highline Motors</div>
      <div className="mt-1 font-mono text-[9px] tracking-[0.14em] text-slate-400 uppercase">Dealership manager</div>
      <div className="mt-5 h-0.5 w-full bg-gold/80" />
    </div>
  )
}

function SidebarNav({ guest, onNavigate }: { guest?: boolean; onNavigate?: () => void }) {
  const { pathname } = useLocation()
  return (
    <nav aria-label="Main" className="mt-7">
      <div className="mb-4 font-mono text-[9px] tracking-[0.16em] text-slate-400 uppercase">Workspace / 01</div>
      <ul className="space-y-1.5">
        {navItems().map((item) => {
          const active = !guest && item.match(pathname)
          const inner = (
            <>
              <PixelIcon name={item.icon} className="size-4 shrink-0" />
              <span className="flex-1 font-pixel text-[15px]">{item.label}</span>
              {active && <PixelIcon name="chevron" className="h-3.5 w-2" />}
            </>
          )
          const classes = cn(
            'flex items-center gap-3 px-3 py-2.5 transition-colors',
            active ? 'bg-gold text-ink shadow-[inset_0_-3px_0_rgb(0_0_0/0.15)]' : 'text-slate-200 hover:bg-night-2 hover:text-gold',
            guest && 'pointer-events-none',
          )
          return (
            <li key={item.label}>
              {guest ? (
                <span className={classes} aria-disabled>
                  {inner}
                </span>
              ) : (
                <NavLink to={item.to} className={classes} onClick={onNavigate} aria-current={active ? 'page' : undefined}>
                  {inner}
                </NavLink>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function LotCard() {
  const { session } = useSession()
  const lot = session?.lot
  const pct = lot && lot.total ? Math.round((lot.available / lot.total) * 100) : 0
  return (
    <div className="border-2 border-night-line bg-night-2 p-3">
      <div className="font-pixel text-[12px] tracking-[0.12em] text-gold uppercase">{lot?.name ?? 'Downtown lot'}</div>
      <div className="mt-2 font-mono text-xs text-slate-200">{lot?.city ?? 'Austin, Texas'}</div>
      <div className="mt-1 font-mono text-[11px] text-slate-400">
        {lot ? `${lot.available} / ${lot.total} available` : 'Loading lot…'}
      </div>
      <div className="mt-3 h-1.5 bg-night-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Vehicles available">
        <div className="h-full bg-sage transition-[width]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function SidebarBody({ guest, onNavigate, onStaffAccess }: { guest?: boolean; onNavigate?: () => void; onStaffAccess?: () => void }) {
  const { staff, logout, error } = useSession()
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      await logout()
      navigate('/login')
    } catch (e) {
      toast.error(errorMessage(e))
    }
  }

  return (
    <div className="flex h-full flex-col px-5 py-7">
      <Brand />
      <SidebarNav guest={guest} onNavigate={onNavigate} />
      <div className="mt-auto space-y-5 pt-8">
        <LotCard />
        <div className={cn('flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] uppercase', error ? 'text-rose' : 'text-mint')}>
          <span className={cn('size-1.5', error ? 'bg-rose' : 'bg-mint')} />
          {error ? 'System offline' : 'System online'}
        </div>
        {staff && (
          <div>
            <div className="font-pixel text-[15px] text-white">{staff.name}</div>
            <div className="mt-0.5 font-mono text-[11px] text-slate-400">{staff.role}</div>
          </div>
        )}
        {guest ? (
          <Button variant="night" className="w-full" onClick={onStaffAccess}>
            [ Staff access ]
          </Button>
        ) : (
          <Button variant="night" className="w-full" onClick={handleLogout}>
            [ Log out ]
          </Button>
        )}
      </div>
    </div>
  )
}

function TopBar({ onMenu, crumb }: { onMenu?: () => void; crumb?: string }) {
  const { session } = useSession()
  return (
    <div className="flex h-14 items-center gap-4 border-b-2 border-night-line/70 bg-ink px-4 font-mono text-[11px] tracking-[0.12em] uppercase sm:px-8">
      {onMenu && (
        <Button variant="night" size="icon-sm" className="lg:hidden" onClick={onMenu} aria-label="Open menu">
          <MenuIcon />
        </Button>
      )}
      <span className="font-screen text-sm tracking-[0.2em] text-gold lg:hidden">H/M</span>
      <span className="hidden text-slate-400 sm:inline">
        Highline / {crumb ?? 'Operations'}
      </span>
      <span className="ml-auto hidden text-slate-200 md:inline">{session ? topBarDate(session.now) : ''}</span>
      <span className="flex items-center gap-2 text-slate-300 md:ml-16">
        <span className={cn('size-2 rounded-full', session?.lot_open === false ? 'bg-rose' : 'bg-mint')} />
        <span className={session?.lot_open === false ? 'text-rose' : 'text-mint'}>{session?.lot_open === false ? 'Lot closed' : 'Lot open'}</span>
      </span>
    </div>
  )
}

function Footer() {
  const { session } = useSession()
  return (
    <footer className="flex items-center justify-between gap-4 border-t-2 border-night-line/50 bg-ink px-4 py-4 font-mono text-[9px] tracking-[0.14em] text-slate-400 uppercase sm:px-8">
      <span>Highline Motors / Internal workspace</span>
      <span>USD · {session?.tz ?? 'CST'}</span>
    </footer>
  )
}

export function AppShell({
  children,
  guest,
  crumb,
  onStaffAccess,
}: {
  children: ReactNode
  guest?: boolean
  crumb?: string
  onStaffAccess?: () => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <div className="min-h-svh bg-ink lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="hidden border-r-2 border-night-line/40 bg-ink lg:sticky lg:top-0 lg:block lg:h-svh lg:overflow-y-auto">
        <SidebarBody guest={guest} onStaffAccess={onStaffAccess} />
      </aside>
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-72 border-r-2 border-night-line bg-ink p-0 text-slate-100">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarBody guest={guest} onNavigate={() => setMenuOpen(false)} onStaffAccess={() => { setMenuOpen(false); onStaffAccess?.() }} />
        </SheetContent>
      </Sheet>
      <div className="flex min-h-svh min-w-0 flex-col">
        <TopBar onMenu={() => setMenuOpen(true)} crumb={crumb} />
        <main className="flex-1 bg-night px-4 py-8 sm:px-8 lg:px-10">{children}</main>
        <Footer />
      </div>
    </div>
  )
}
