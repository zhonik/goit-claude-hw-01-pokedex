import { useCallback, useEffect, useRef, useState } from 'react'
import {
  fetchPokemonPage,
  searchPokemon,
  type Pokemon,
  type PokemonPage,
} from '@/lib/pokeapi'

type Status = 'loading' | 'success' | 'error'

function toError(e: unknown): Error {
  return e instanceof Error ? e : new Error(String(e))
}

function isAbort(e: unknown): boolean {
  return e instanceof DOMException && e.name === 'AbortError'
}

type PageLoader = (offset: number, signal: AbortSignal) => Promise<PokemonPage>

function loaderFor(query: string): PageLoader {
  return query
    ? (offset, signal) => searchPokemon(query, offset, undefined, signal)
    : (offset, signal) => fetchPokemonPage(offset, undefined, signal)
}

/** Каталог (порожній `query`) або результати пошуку за частиною імені. */
export function usePokemonList(query = '') {
  const [items, setItems] = useState<Pokemon[]>([])
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState<Error | null>(null)
  const [hasMore, setHasMore] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadMoreError, setLoadMoreError] = useState<Error | null>(null)
  const [total, setTotal] = useState<number | null>(null)
  const [attempt, setAttempt] = useState(0)
  // Для якого запиту зараз показаний стан: зміна `query` скидає його під час рендеру.
  const [shownQuery, setShownQuery] = useState(query)
  const moreController = useRef<AbortController | null>(null)

  if (shownQuery !== query) {
    setShownQuery(query)
    setItems([])
    setStatus('loading')
    setError(null)
    setHasMore(false)
    setTotal(null)
    setLoadingMore(false)
    setLoadMoreError(null)
  }

  // Перша сторінка: при старті, при зміні запиту і при повторі після помилки.
  useEffect(() => {
    const controller = new AbortController()
    loaderFor(query)(0, controller.signal)
      .then((page) => {
        // Запит уже скасовано (змінився пошук або повтор): відповідь застаріла.
        if (controller.signal.aborted) return
        setItems(page.items)
        setHasMore(page.hasMore)
        setTotal(page.total ?? null)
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
  }, [attempt, query])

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
    loaderFor(query)(items.length, controller.signal)
      .then((page) => {
        if (controller.signal.aborted) return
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
  }, [items.length, query])

  return {
    items,
    status,
    error,
    hasMore,
    total,
    loadingMore,
    loadMoreError,
    loadMore,
    retry,
  }
}
