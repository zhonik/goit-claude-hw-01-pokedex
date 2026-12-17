import { useCallback, useEffect, useState } from 'react'
import { fetchPokemonFull, type PokemonDetails } from '@/lib/pokeapi'

type Status = 'idle' | 'loading' | 'success' | 'error'

function isAbort(e: unknown): boolean {
  return e instanceof DOMException && e.name === 'AbortError'
}

/** Повні дані покемона для вікна деталей; порожнє `name` — нічого не вантажити. */
export function usePokemonDetails(name: string) {
  const [details, setDetails] = useState<PokemonDetails | null>(null)
  const [status, setStatus] = useState<Status>(name ? 'loading' : 'idle')
  const [error, setError] = useState<Error | null>(null)
  const [attempt, setAttempt] = useState(0)
  // Для якого імені показаний стан: зміна імені скидає його під час рендеру.
  const [shownFor, setShownFor] = useState(name)

  if (shownFor !== name) {
    setShownFor(name)
    setDetails(null)
    setError(null)
    setStatus(name ? 'loading' : 'idle')
  }

  useEffect(() => {
    if (!name) return
    const controller = new AbortController()
    fetchPokemonFull(name, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setDetails(data)
        setStatus('success')
      })
      .catch((e: unknown) => {
        if (controller.signal.aborted || isAbort(e)) return
        setError(e instanceof Error ? e : new Error(String(e)))
        setStatus('error')
      })
    return () => controller.abort()
  }, [name, attempt])

  const retry = useCallback(() => {
    setError(null)
    setStatus('loading')
    setAttempt((n) => n + 1)
  }, [])

  return { details, status, error, retry }
}
