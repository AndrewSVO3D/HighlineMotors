// Talks to the real ASP.NET backend. Vite's dev server proxies /api to http://127.0.0.1:5000
// (see vite.config.ts), so the browser thinks it's one site and no CORS setup is needed.
import { idToken } from '@/lib/firebase'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export const SESSION_EXPIRED_EVENT = 'hm:session-expired'

export type RequestInit = { method?: string; body?: unknown; signal?: AbortSignal }

// ASP.NET sends errors as ProblemDetails: { title, detail } or, for validation, { title, errors: { Field: [msg] } }
function problemMessage(data: unknown, status: number): string {
  if (data && typeof data === 'object') {
    const p = data as { title?: string; detail?: string; errors?: Record<string, string[]> }
    if (p.errors) {
      const [field, messages] = Object.entries(p.errors)[0] ?? []
      if (field && messages?.length) return `${field.replace(/^\$\.?/, '') || 'Request'}: ${messages[0]}`
    }
    if (p.detail) return p.detail
    if (p.title) return p.title
  }
  if (status === 401) return 'Please sign in again.'
  if (status === 403) return "Your role isn't allowed to do that."
  return `Request failed (${status}).`
}

/** Calls the backend: `backend('/vehicles/counts')` → GET http://127.0.0.1:5000/api/vehicles/counts */
export async function backend<T>(path: string, init?: RequestInit): Promise<{ data: T; headers: Headers }> {
  const token = await idToken()
  const headers: Record<string, string> = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (init?.body !== undefined) headers['Content-Type'] = 'application/json'

  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method: init?.method ?? 'GET',
      headers,
      body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: init?.signal,
    })
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e
    throw new ApiError(0, "Can't reach the dealership server. Is the backend running on port 5000?")
  }

  const text = await response.text()
  let data: unknown = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!response.ok) {
    if (response.status === 401 && path !== '/auth/me') window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    // the Vite proxy answers 500/502/504 with an empty body when the backend isn't running
    if (!text && response.status >= 500) throw new ApiError(0, "Can't reach the dealership server. Is the backend running on port 5000?")
    throw new ApiError(response.status, problemMessage(data, response.status))
  }
  return { data: data as T, headers: response.headers }
}

export async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  return (await backend<T>(path, { signal })).data
}
