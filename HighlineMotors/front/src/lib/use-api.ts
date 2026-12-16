import { useCallback, useEffect, useState } from 'react'
import { api, errorMessage } from './api'

export type ApiState<T> = {
  data: T | null
  error: string | null
  loading: boolean
  reload: () => void
}

/** Fetches `path` (skips when null) and refetches whenever it changes. Keeps the last data while reloading. */
export function useApi<T>(path: string | null): ApiState<T> {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(path !== null)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    if (path === null) return
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    api<T>(path, { signal: controller.signal })
      .then((result) => {
        setData(result)
        setLoading(false)
      })
      .catch((e) => {
        if (controller.signal.aborted) return
        setError(errorMessage(e))
        setLoading(false)
      })
    return () => controller.abort()
  }, [path, nonce])

  const reload = useCallback(() => setNonce((n) => n + 1), [])
  return { data, error, loading, reload }
}
