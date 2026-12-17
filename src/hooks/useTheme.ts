import { useCallback, useEffect, useRef, useState } from 'react'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark'
}

// localStorage може бути недоступний (приватний режим, заборона cookies).
function readStoredTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return isTheme(value) ? value : null
  } catch {
    return null
  }
}

function storeTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Вибір просто не переживе перезавантаження.
  }
}

// Те саме, що робить inline-скрипт в index.html: клас і color-scheme.
function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
}

/**
 * Тема сторінки. Початкове значення ставить inline-скрипт в index.html (клас
 * `dark` на <html>). Поки користувач нічого не вибрав, тема йде за системою.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  )
  // Ручний вибір у цій вкладці. Потрібен, бо без localStorage (приватний
  // режим) лише сховище не скаже, що користувач уже вибирав.
  const userChose = useRef(readStoredTheme() !== null)

  useEffect(() => {
    // Система: лише поки користувач нічого не вибрав.
    const media = window.matchMedia(DARK_QUERY)
    const onSystemChange = (e: MediaQueryListEvent) => {
      if (userChose.current || readStoredTheme()) return
      const next: Theme = e.matches ? 'dark' : 'light'
      applyTheme(next)
      setTheme(next)
    }
    // Інші вкладки: подія storage приходить, коли там змінили тему.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY && e.key !== null) return
      const stored = readStoredTheme()
      if (stored) {
        userChose.current = true
        applyTheme(stored)
        setTheme(stored)
      } else {
        userChose.current = false
        const next: Theme = media.matches ? 'dark' : 'light'
        applyTheme(next)
        setTheme(next)
      }
    }
    media.addEventListener('change', onSystemChange)
    window.addEventListener('storage', onStorage)
    return () => {
      media.removeEventListener('change', onSystemChange)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    userChose.current = true
    applyTheme(next)
    storeTheme(next)
    setTheme(next)
  }, [theme])

  return { theme, toggleTheme }
}
