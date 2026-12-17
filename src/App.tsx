import { useRef } from 'react'
import { EmptyState } from '@/components/EmptyState'
import { ErrorAlert } from '@/components/ErrorAlert'
import { PokemonCard } from '@/components/PokemonCard'
import { PokemonCardSkeleton } from '@/components/PokemonCardSkeleton'
import { PokemonDetailsDialog } from '@/components/PokemonDetailsDialog'
import { PokemonGrid } from '@/components/PokemonGrid'
import { SearchBar } from '@/components/SearchBar'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Button } from '@/components/ui/button'
import { usePokemonList } from '@/hooks/usePokemonList'
import { useSearchQuery } from '@/hooks/useSearchQuery'
import { useSelectedPokemon } from '@/hooks/useSelectedPokemon'
import { PAGE_SIZE } from '@/lib/pokeapi'

function Skeletons({ count }: { count: number }) {
  return Array.from({ length: count }, (_, i) => (
    <li key={`skeleton-${i}`}>
      <PokemonCardSkeleton />
    </li>
  ))
}

function App() {
  const { input, setInput, query, pending } = useSearchQuery()
  const { selected, open: openDetails, close: closeDetails } = useSelectedPokemon()
  // Картка, з якої відкрили деталі: на неї повертається фокус після закриття.
  const detailsOpener = useRef<HTMLElement | null>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const {
    items,
    status,
    error,
    hasMore,
    total,
    loadingMore,
    loadMoreError,
    loadMore,
    retry,
  } = usePokemonList(query)
  const clearSearch = () => {
    setInput('')
    searchInputRef.current?.focus()
  }
  // Поки введене не дійшло до запиту (debounce), результати попереднього
  // запиту не підписуємо: лічильник і «нічого не знайдено» ховаються.
  const settled = status === 'success' && query !== '' && !pending
  const nothingFound = settled && total === 0
  const foundText = settled && total !== null && total > 0 ? `Знайдено: ${total}` : ''
  // Шапка вікна деталей з'являється одразу з даних картки, якщо вона є у списку.
  const selectedPreview = items.find((p) => p.name === selected)

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <header className="mb-6 flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold">Pokédex</h1>
          <ThemeToggle />
        </header>

        <div className="mb-6 flex flex-col gap-2">
          <SearchBar
            value={input}
            onChange={setInput}
            onClear={clearSearch}
            inputRef={searchInputRef}
          />
          {/* Live-регіон завжди в DOM: екранні читачі озвучують зміну вмісту. */}
          <p aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
            {foundText}
          </p>
        </div>

        {status === 'loading' && (
          <div role="status" aria-live="polite">
            <span className="sr-only">Завантаження покемонів…</span>
            <PokemonGrid>
              <Skeletons count={PAGE_SIZE} />
            </PokemonGrid>
          </div>
        )}

        {status === 'error' && (
          <ErrorAlert
            title="Не вдалося завантажити покемонів"
            error={error}
            onRetry={retry}
          />
        )}

        {nothingFound && <EmptyState query={query} onClear={clearSearch} />}

        {status === 'success' && !nothingFound && !(pending && total === 0) && (
          <div
            aria-busy={pending}
            className={pending ? 'opacity-60 transition-opacity' : 'transition-opacity'}
          >
            <PokemonGrid>
              {items.map((pokemon) => (
                <li key={pokemon.id}>
                  <PokemonCard
                    pokemon={pokemon}
                    onSelect={(p, card) => {
                      detailsOpener.current = card
                      openDetails(p.name)
                    }}
                  />
                </li>
              ))}
              {loadingMore && <Skeletons count={PAGE_SIZE} />}
            </PokemonGrid>

            {loadMoreError && (
              <div className="mt-6">
                <ErrorAlert
                  title="Не вдалося завантажити наступних покемонів"
                  error={loadMoreError}
                  onRetry={loadMore}
                />
              </div>
            )}

            {hasMore && !loadMoreError && (
              <div className="mt-8 flex justify-center">
                <Button onClick={loadMore} disabled={loadingMore}>
                  {loadingMore ? 'Завантаження…' : 'Показати ще'}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <PokemonDetailsDialog
        name={selected}
        preview={selectedPreview}
        returnFocusRef={detailsOpener}
        onSelect={openDetails}
        onClose={closeDetails}
      />
    </main>
  )
}

export default App
