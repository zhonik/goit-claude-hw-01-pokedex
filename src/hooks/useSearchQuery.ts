import { useCallback, useEffect, useRef, useState } from 'react'

const PARAM = 'q'
const DEBOUNCE_MS = 300

function readQueryFromUrl(): string {
  return new URLSearchParams(window.location.search).get(PARAM) ?? ''
}

/**
 * Рядок пошуку: `input` оновлюється одразу (для поля), `query` — із затримкою
 * (для запитів) і синхронізується з `?q=` в адресі. Очищення застосовується
 * одразу, без затримки. `pending` — введене ще не дійшло до `query`.
 */
export function useSearchQuery() {
  const [input, setInputState] = useState(readQueryFromUrl)
  const [query, setQuery] = useState(() => input.trim())
  const timer = useRef<number | undefined>(undefined)

  const setInput = useCallback((value: string) => {
    setInputState(value)
    window.clearTimeout(timer.current)
    const next = value.trim()
    if (next === '') {
      setQuery('')
      return
    }
    timer.current = window.setTimeout(() => setQuery(next), DEBOUNCE_MS)
  }, [])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Адреса → стан: «Назад/Вперед» або інша зміна `?q=` без перезавантаження.
  useEffect(() => {
    const onPopState = () => {
      const fromUrl = readQueryFromUrl()
      window.clearTimeout(timer.current)
      setInputState(fromUrl)
      setQuery(fromUrl.trim())
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  // Стан → адреса.
  useEffect(() => {
    const url = new URL(window.location.href)
    if (query) url.searchParams.set(PARAM, query)
    else url.searchParams.delete(PARAM)
    if (url.href !== window.location.href) {
      window.history.replaceState(null, '', url)
    }
  }, [query])

  return { input, setInput, query, pending: input.trim() !== query }
}
