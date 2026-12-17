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

export async function fetchPokemonPage(
  offset: number,
  limit = PAGE_SIZE,
  signal?: AbortSignal,
): Promise<PokemonPage> {
  // Власний контролер, щоб при першій же помилці скасувати решту запитів сторінки.
  const inner = new AbortController()
  const forwardAbort = () => inner.abort(signal?.reason)
  if (signal?.aborted) forwardAbort()
  signal?.addEventListener('abort', forwardAbort, { once: true })
  try {
    const list = await getJson<PokemonListResponse>(
      `${API_BASE}/pokemon?offset=${offset}&limit=${limit}`,
      inner.signal,
    )
    const details = await Promise.all(
      list.results.map((r) =>
        getJson<PokemonResponse>(`${API_BASE}/pokemon/${r.name}`, inner.signal),
      ),
    )
    return { items: details.map(toPokemon), hasMore: list.next !== null }
  } catch (e) {
    inner.abort()
    throw e
  } finally {
    signal?.removeEventListener('abort', forwardAbort)
  }
}
