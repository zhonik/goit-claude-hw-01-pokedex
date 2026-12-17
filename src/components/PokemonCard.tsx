import { PokemonTypeBadges } from '@/components/PokemonTypeBadges'
import { Card, CardContent } from '@/components/ui/card'
import { capitalize, formatNumber } from '@/lib/format'
import type { Pokemon } from '@/lib/pokeapi'

interface PokemonCardProps {
  pokemon: Pokemon
  /**
   * Клік або Enter/Space на картці: відкрити деталі. Другий аргумент — сама
   * картка, щоб після закриття вікна повернути на неї фокус.
   */
  onSelect?: (pokemon: Pokemon, card: HTMLButtonElement) => void
}

export function PokemonCard({ pokemon, onSelect }: PokemonCardProps) {
  const name = capitalize(pokemon.name)
  return (
    <button
      type="button"
      onClick={(e) => onSelect?.(pokemon, e.currentTarget)}
      aria-label={`Деталі: ${name}`}
      className="block w-full cursor-pointer rounded-xl text-left focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <Card className="gap-3 py-4 transition-shadow hover:shadow-md">
        <CardContent className="flex flex-col items-center gap-3 px-4">
          <div className="flex aspect-square w-full items-center justify-center rounded-lg bg-muted">
            {pokemon.image ? (
              <img
                src={pokemon.image}
                alt={name}
                loading="lazy"
                className="size-4/5 object-contain"
              />
            ) : (
              <span className="text-sm text-muted-foreground">Немає фото</span>
            )}
          </div>
          <div className="flex w-full flex-col items-center gap-1">
            <span className="text-xs font-medium text-muted-foreground">
              {formatNumber(pokemon.id)}
            </span>
            <h2 className="text-base font-semibold">{name}</h2>
          </div>
          <PokemonTypeBadges types={pokemon.types} />
        </CardContent>
      </Card>
    </button>
  )
}
