import { useCallback, useEffect, useState } from 'react'
import { readParam, writeParam } from '@/lib/url'

const PARAM = 'pokemon'

/**
 * Який покемон відкритий у вікні деталей. Синхронізується з `?pokemon=` в
 * адресі (разом із `?q=` пошуку), тож посилання і перезавантаження відкривають
 * те саме вікно.
 */
export function useSelectedPokemon() {
  const [selected, setSelected] = useState(() => readParam(PARAM))

  useEffect(() => {
    const onPopState = () => setSelected(readParam(PARAM))
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const open = useCallback((name: string) => {
    writeParam(PARAM, name)
    setSelected(name)
  }, [])

  const close = useCallback(() => {
    writeParam(PARAM, '')
    setSelected('')
  }, [])

  return { selected, open, close }
}
