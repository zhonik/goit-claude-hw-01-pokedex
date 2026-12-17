// `||`, а не `??`: порожня змінна (`VITE_POKEAPI_URL=`) теж означає «за замовчуванням».
export const API_BASE =
  import.meta.env.VITE_POKEAPI_URL?.trim() || 'https://pokeapi.co/api/v2'

export const PAGE_SIZE = 20

export interface Pokemon {
  id: number
  name: string
  image: string | null
  types: string[]
}

export interface PokemonPage {
  items: Pokemon[]
  hasMore: boolean
  /** Скільки всього знайдено (лише для пошуку). */
  total?: number
}

interface NamedApiResource {
  name: string
  url: string
}

interface PokemonListResponse {
  count: number
  next: string | null
  previous: string | null
  results: NamedApiResource[]
}

interface PokemonResponse {
  id: number
  name: string
  sprites: {
    front_default: string | null
    other?: {
      'official-artwork'?: { front_default: string | null }
    }
  }
  types: { slot: number; type: NamedApiResource }[]
}

function isAbortError(e: unknown): boolean {
  return e instanceof DOMException && e.name === 'AbortError'
}

// Помилки для користувача — українською; технічні деталі лишаються в `cause`.
async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, { signal })
  } catch (e) {
    if (isAbortError(e)) throw e
    throw new Error(
      'Немає з\'єднання з PokeAPI. Перевір інтернет і спробуй ще раз.',
      { cause: e },
    )
  }
  if (!res.ok) {
    throw new Error(`PokeAPI відповів помилкою ${res.status}.`, {
      cause: new Error(`${res.status} ${res.statusText} ${url}`),
    })
  }
  try {
    return (await res.json()) as T
  } catch (e) {
    if (isAbortError(e)) throw e
    throw new Error('PokeAPI повернув некоректні дані.', { cause: e })
  }
}

function toPokemon(data: PokemonResponse): Pokemon {
  return {
    id: data.id,
    name: data.name,
    image:
      data.sprites.other?.['official-artwork']?.front_default ??
      data.sprites.front_default,
    types: [...data.types]
      .sort((a, b) => a.slot - b.slot)
      .map((t) => t.type.name),
  }
}

// Деталі для списку імен. Власний контролер, щоб при першій же помилці
// скасувати решту запитів сторінки.
export async function fetchPokemonDetails(
  names: string[],
  signal?: AbortSignal,
): Promise<Pokemon[]> {
  const inner = new AbortController()
  const forwardAbort = () => inner.abort(signal?.reason)
  if (signal?.aborted) forwardAbort()
  signal?.addEventListener('abort', forwardAbort, { once: true })
  try {
    const details = await Promise.all(
      names.map((name) =>
        getJson<PokemonResponse>(`${API_BASE}/pokemon/${name}`, inner.signal),
      ),
    )
    return details.map(toPokemon)
  } catch (e) {
    inner.abort()
    throw e
  } finally {
    signal?.removeEventListener('abort', forwardAbort)
  }
}

export async function fetchPokemonPage(
  offset: number,
  limit = PAGE_SIZE,
  signal?: AbortSignal,
): Promise<PokemonPage> {
  const list = await getJson<PokemonListResponse>(
    `${API_BASE}/pokemon?offset=${offset}&limit=${limit}`,
    signal,
  )
  const items = await fetchPokemonDetails(
    list.results.map((r) => r.name),
    signal,
  )
  return { items, hasMore: list.next !== null }
}

// Список усіх імен (~1300) один раз на сесію сторінки. Спільний запит іде без
// signal викликача: інакше скасування одного пошуку зламало б кеш для інших.
let namesCache: Promise<string[]> | null = null

function abortable<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise
  if (signal.aborted) return Promise.reject(signal.reason)
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(signal.reason)
    signal.addEventListener('abort', onAbort, { once: true })
    promise.then(resolve, reject).finally(() => {
      signal.removeEventListener('abort', onAbort)
    })
  })
}

export function fetchAllPokemonNames(signal?: AbortSignal): Promise<string[]> {
  if (!namesCache) {
    namesCache = getJson<PokemonListResponse>(
      `${API_BASE}/pokemon?limit=100000`,
    ).then(
      (list) => list.results.map((r) => r.name),
      (e: unknown) => {
        namesCache = null // помилка не кешується: «Спробувати ще» запитає знову
        throw e
      },
    )
  }
  return abortable(namesCache, signal)
}

export function normalizeQuery(query: string): string {
  return query.trim().toLowerCase()
}

export async function searchPokemon(
  query: string,
  offset: number,
  limit = PAGE_SIZE,
  signal?: AbortSignal,
): Promise<PokemonPage> {
  const q = normalizeQuery(query)
  const names = await fetchAllPokemonNames(signal)
  const matches = names.filter((name) => name.includes(q))
  const items = await fetchPokemonDetails(
    matches.slice(offset, offset + limit),
    signal,
  )
  return {
    items,
    hasMore: offset + limit < matches.length,
    total: matches.length,
  }
}
