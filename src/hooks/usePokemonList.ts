import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchPokemonPage, type Pokemon } from '@/lib/pokeapi'

type Status = 'loading' | 'success' | 'error'

function toError(e: unknown): Error {
  return e instanceof Error ? e : new Error(String(e))
}

function isAbort(e: unknown): boolean {
  return e instanceof DOMException && e.name === 'AbortError'
}

export function usePokemonList() {
  const [items, setItems] = useState<Pokemon[]>([])
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState<Error | null>(null)
  const [hasMore, setHasMore] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadMoreError, setLoadMoreError] = useState<Error | null>(null)
  const [attempt, setAttempt] = useState(0)
  const moreController = useRef<AbortController | null>(null)

  // Перше завантаження (і повтор після помилки через retry).
  useEffect(() => {
    const controller = new AbortController()
    fetchPokemonPage(0, undefined, controller.signal)
      .then((page) => {
        setItems(page.items)
        setHasMore(page.hasMore)
        setStatus('success')
      })
      .catch((e: unknown) => {
        if (isAbort(e)) return
        setError(toError(e))
        setStatus('error')
      })
    return () => {
      controller.abort()
      moreController.current?.abort()
      moreController.current = null
    }
  }, [attempt])

  const retry = useCallback(() => {
    setItems([])
    setStatus('loading')
    setError(null)
    setLoadingMore(false)
    setLoadMoreError(null)
    setAttempt((n) => n + 1)
  }, [])

  const loadMore = useCallback(() => {
    // Ref, а не стан: другий виклик до перерендеру теж має побачити, що запит уже йде.
    if (moreController.current) return
    const controller = new AbortController()
    moreController.current = controller
    setLoadingMore(true)
    setLoadMoreError(null)
    fetchPokemonPage(items.length, undefined, controller.signal)
      .then((page) => {
        setItems((prev) => [...prev, ...page.items])
        setHasMore(page.hasMore)
      })
      .catch((e: unknown) => {
        if (!isAbort(e)) setLoadMoreError(toError(e))
      })
      .finally(() => {
        if (moreController.current === controller) moreController.current = null
        if (!controller.signal.aborted) setLoadingMore(false)
      })
  }, [items.length])

  return {
    items,
    status,
    error,
    hasMore,
    loadingMore,
    loadMoreError,
    loadMore,
    retry,
  }
}
