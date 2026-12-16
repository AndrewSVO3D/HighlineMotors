import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, SESSION_EXPIRED_EVENT } from './api'
import { signIn, signOutUser } from './firebase'
import type { SessionInfo, Staff } from './types'

type SessionContextValue = {
  session: SessionInfo | null
  error: string | null
  staff: Staff | null
  refresh: () => Promise<void>
  login: (username: string, password: string, remember: boolean) => Promise<void>
  logout: () => Promise<void>
}

const SessionContext = createContext<SessionContextValue | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionInfo | null>(null)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setSession(await api<SessionInfo>('/session'))
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load session.')
    }
  }, [])

  useEffect(() => {
    void refresh()
    const onExpired = () => setSession((s) => (s ? { ...s, staff: null } : s))
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired)
    const timer = window.setInterval(() => void refresh(), 60_000)
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired)
      window.clearInterval(timer)
    }
  }, [refresh])

  // Sign in with Firebase, then ask the backend who this is (GET /api/auth/me).
  const login = useCallback(
    async (email: string, password: string, remember: boolean) => {
      await signIn(email, password, remember)
      const next = await api<SessionInfo>('/session')
      if (!next.staff) {
        await signOutUser()
        throw new Error('Signed in, but this account is not linked to an employee (employee.firebase_uid).')
      }
      setSession(next)
      setError(null)
    },
    [],
  )

  const logout = useCallback(async () => {
    await signOutUser()
    await refresh()
  }, [refresh])

  const value = useMemo(
    () => ({ session, error, staff: session?.staff ?? null, refresh, login, logout }),
    [session, error, refresh, login, logout],
  )
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession must be used inside SessionProvider')
  return ctx
}
