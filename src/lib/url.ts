// Параметри адреси сторінки (?q=, ?pokemon=) без роутера.

export function readParam(name: string): string {
  return new URLSearchParams(window.location.search).get(name) ?? ''
}

/** Оновлює один параметр через replaceState; порожнє значення прибирає його. */
export function writeParam(name: string, value: string) {
  const url = new URL(window.location.href)
  if (value) url.searchParams.set(name, value)
  else url.searchParams.delete(name)
  if (url.href !== window.location.href) {
    window.history.replaceState(window.history.state, '', url)
  }
}
