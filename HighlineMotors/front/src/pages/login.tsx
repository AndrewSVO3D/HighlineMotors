import { useRef, useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/app-shell'
import { LotScene } from '@/components/pixel/lot-scene'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { errorMessage } from '@/lib/api'
import { useSession } from '@/lib/session'

const STEPS = ['Stock the lot', 'Meet your customers', 'Close the deal']

export default function LoginPage() {
  const { session, login } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const usernameRef = useRef<HTMLInputElement>(null)
  const [typedUsername, setUsername] = useState<string | null>(null)
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const demo = session?.demo_login ?? null
  const username = typedUsername ?? demo?.username ?? ''
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'
  if (session?.staff && !submitting) return <Navigate to={from} replace />

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!username.trim() || !password) {
      setError('Enter your work email and password.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await login(username.trim(), password, remember)
      navigate(from, { replace: true })
    } catch (err) {
      setError(errorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <AppShell guest crumb="Operations" onStaffAccess={() => usernameRef.current?.focus()}>
      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-8">
        <div className="min-w-0">
          <p className="font-screen text-xs tracking-[0.2em] text-gold uppercase">Welcome to the lot</p>
          <h1 className="mt-5 font-pixel text-3xl leading-snug text-white sm:text-[34px]">
            Big ambitions.
            <br />
            Pixel-perfect operations.
          </h1>
          <p className="mt-5 font-mono text-[13px] leading-relaxed text-slate-400">
            Manage the cars. Build the relationships.
            <br />
            Make every day a highline day.
          </p>

          <div className="mt-10 border-b-2 border-night-line">
            <LotScene className="pixelated block h-auto w-full" />
          </div>

          <ol className="mt-7 space-y-4 font-mono text-xs tracking-[0.1em] uppercase">
            {STEPS.map((step, i) => (
              <li key={step} className={i === STEPS.length - 1 ? 'text-sage' : 'text-gold'}>
                {String(i + 1).padStart(2, '0')} / {step}
              </li>
            ))}
          </ol>
          <p className="mt-8 font-mono text-xs text-slate-400">A familiar workspace. A new perspective.</p>
        </div>

        <div className="order-first xl:order-none xl:pt-8">
          <div className="bg-paper-2 text-ink-soft shadow-pixel">
            <div className="bg-strip px-4 py-2 font-pixel text-[13px] tracking-[0.14em] text-ink uppercase">Staff terminal</div>
            <form onSubmit={handleSubmit} className="space-y-5 px-5 pt-7 pb-6" noValidate>
              <div>
                <div className="font-screen text-2xl tracking-[0.12em] text-ink">HIGHLINE</div>
                <div className="font-screen text-sm tracking-[0.45em] text-mist">MOTORS</div>
                <p className="mt-5 font-mono text-xs text-mist">Your next shift starts here.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="username">Work email</Label>
                <Input
                  id="username"
                  ref={usernameRef}
                  autoComplete="username"
                  type="email"
                  placeholder="you@highlinemotors.com"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  aria-invalid={Boolean(error) || undefined}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(error) || undefined}
                  autoFocus
                />
              </div>
              <label className="flex cursor-pointer items-center gap-3 font-mono text-xs text-mist">
                <Checkbox checked={remember} onCheckedChange={(v) => setRemember(Boolean(v))} />
                Keep me signed in
              </label>

              {error && (
                <p role="alert" className="border-2 border-ink bg-rose-soft px-3 py-2 font-mono text-xs text-ink">
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full justify-start text-base tracking-[0.1em] uppercase" size="lg" disabled={submitting}>
                {submitting ? 'Checking…' : 'Log in >'}
              </Button>

              <div className="space-y-1.5 font-mono text-[11px] text-mist">
                <p>Authorized employees only. Sign in with your Firebase account.</p>
                <p className="text-[10px]">Secure access / Downtown dealership</p>
                {demo && (
                  <p className="pt-2 text-[10px] text-ink-soft">
                    Demo login: {demo.username} / {demo.password}
                  </p>
                )}
              </div>
            </form>
          </div>
          <p className="mt-6 text-center font-mono text-[11px] tracking-[0.14em] text-gold uppercase">[ Retro edition / v.02 ]</p>
        </div>
      </div>
    </AppShell>
  )
}
