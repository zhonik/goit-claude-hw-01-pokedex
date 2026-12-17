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
  // Поля для вікна деталей (фіча 4).
  height: number // дециметри
  weight: number // гектограми
  base_experience: number | null
  abilities: { ability: NamedApiResource; is_hidden: boolean; slot: number }[]
  stats: { base_stat: number; stat: NamedApiResource }[]
  species: NamedApiResource
}

interface SpeciesResponse {
  genera: { genus: string; language: NamedApiResource }[]
  flavor_text_entries: { flavor_text: string; language: NamedApiResource }[]
  evolution_chain: { url: string } | null
}

interface ChainLink {
  species: NamedApiResource
  evolves_to: ChainLink[]
}

interface EvolutionChainResponse {
  chain: ChainLink
}

export interface EvolutionMember {
  id: number
  name: string
  image: string
}

export interface PokemonDetails extends Pokemon {
  heightM: number
  weightKg: number
  baseExperience: number | null
  abilities: { name: string; hidden: boolean }[]
  stats: { name: string; value: number }[]
  genus: string | null
  description: string | null
  /** Стадії еволюції по рівнях; у рівні може бути кілька гілок (Eevee). */
  evolution: EvolutionMember[][]
}

/** HTTP-помилка PokeAPI зі статусом (наприклад 404 — немає такого покемона). */
export class ApiError extends Error {
  readonly status: number
  constructor(message: string, status: number, options?: ErrorOptions) {
    super(message, options)
    this.name = 'ApiError'
    this.status = status
  }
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
    throw new ApiError(`PokeAPI відповів помилкою ${res.status}.`, res.status, {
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

// ---------- Деталі одного покемона (фіча 4) ----------

const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  'special-attack': 'Sp. Atk',
  'special-defense': 'Sp. Def',
  speed: 'Speed',
}

/** id з URL ресурсу: `.../pokemon-species/25/` → 25. */
function idFromUrl(url: string): number {
  const match = /\/(\d+)\/?$/.exec(url)
  return match ? Number(match[1]) : 0
}

export function artworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
}

function englishOnly<T extends { language: NamedApiResource }>(
  entries: T[],
): T[] {
  return entries.filter((e) => e.language.name === 'en')
}

// Обхід дерева еволюцій у ширину: кожен рівень — одна стадія.
function chainToStages(chain: ChainLink): EvolutionMember[][] {
  const stages: EvolutionMember[][] = []
  let level: ChainLink[] = [chain]
  while (level.length > 0) {
    stages.push(
      level.map((link) => {
        const id = idFromUrl(link.species.url)
        return { id, name: link.species.name, image: artworkUrl(id) }
      }),
    )
    level = level.flatMap((link) => link.evolves_to)
  }
  return stages
}

const detailsCache = new Map<string, PokemonDetails>()

/**
 * Повні дані для вікна деталей: /pokemon → /pokemon-species → /evolution-chain.
 * Успішний результат кешується за ім'ям.
 */
export async function fetchPokemonFull(
  name: string,
  signal?: AbortSignal,
): Promise<PokemonDetails> {
  const key = name.toLowerCase()
  const cached = detailsCache.get(key)
  if (cached) return cached

  let data: PokemonResponse
  try {
    data = await getJson<PokemonResponse>(
      `${API_BASE}/pokemon/${encodeURIComponent(key)}`,
      signal,
    )
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) {
      throw new Error(`Покемона «${name}» не знайдено.`, { cause: e })
    }
    throw e
  }
  const species = await getJson<SpeciesResponse>(data.species.url, signal)
  const chain = species.evolution_chain
    ? await getJson<EvolutionChainResponse>(species.evolution_chain.url, signal)
    : null

  const flavor = englishOnly(species.flavor_text_entries).at(-1)
  const details: PokemonDetails = {
    ...toPokemon(data),
    heightM: data.height / 10,
    weightKg: data.weight / 10,
    baseExperience: data.base_experience,
    abilities: [...data.abilities]
      .sort((a, b) => a.slot - b.slot)
      .map((a) => ({ name: a.ability.name, hidden: a.is_hidden })),
    stats: data.stats.map((s) => ({
      name: STAT_LABELS[s.stat.name] ?? s.stat.name,
      value: s.base_stat,
    })),
    genus: englishOnly(species.genera)[0]?.genus ?? null,
    description: flavor
      ? flavor.flavor_text.replace(/[\f\n\r]+/g, ' ').replace(/\s+/g, ' ').trim()
      : null,
    evolution: chain ? chainToStages(chain.chain) : [],
  }
  detailsCache.set(key, details)
  return details
}
