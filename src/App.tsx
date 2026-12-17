import { AlertCircle } from 'lucide-react'
import { PokemonCard } from '@/components/PokemonCard'
import { PokemonCardSkeleton } from '@/components/PokemonCardSkeleton'
import { PokemonGrid } from '@/components/PokemonGrid'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { usePokemonList } from '@/hooks/usePokemonList'
import { PAGE_SIZE } from '@/lib/pokeapi'

function Skeletons({ count }: { count: number }) {
  return Array.from({ length: count }, (_, i) => (
    <li key={`skeleton-${i}`}>
      <PokemonCardSkeleton />
    </li>
  ))
}

function ErrorAlert({
  title,
  error,
  onRetry,
}: {
  title: string
  error: Error | null
  onRetry: () => void
}) {
  return (
    <Alert variant="destructive">
      <AlertCircle />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>
        <p>{error?.message ?? 'Невідома помилка'}</p>
        <Button variant="outline" size="sm" className="mt-2" onClick={onRetry}>
          Спробувати ще
        </Button>
      </AlertDescription>
    </Alert>
  )
}

function App() {
  const {
    items,
    status,
    error,
    hasMore,
    loadingMore,
    loadMoreError,
    loadMore,
    retry,
  } = usePokemonList()

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <header className="mb-8">
          <h1 className="text-3xl font-bold">Pokédex</h1>
        </header>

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

        {status === 'success' && (
          <>
            <PokemonGrid>
              {items.map((pokemon) => (
                <li key={pokemon.id}>
                  <PokemonCard pokemon={pokemon} />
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
          </>
        )}
      </div>
    </main>
  )
}

export default App
