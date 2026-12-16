// Every page calls api('/something'). Instead of fetching a mock server, this hands the request to
// the translator in ./backend/routes.ts, which calls the real ASP.NET endpoints and reshapes the JSON.
import { ApiError, SESSION_EXPIRED_EVENT, type RequestInit } from './backend/http'
import { handle } from './backend/routes'

export { ApiError, SESSION_EXPIRED_EVENT }

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  return (await handle(path, init)) as T
}

export function errorMessage(e: unknown): string {
  if (e instanceof Error) return e.message
  return 'Something went wrong. Try again.'
}
