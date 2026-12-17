import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { capitalize, formatNumber } from '@/lib/format'
import type { Pokemon } from '@/lib/pokeapi'
import { fallbackTypeColor, typeColors } from '@/lib/typeColors'
import { cn } from '@/lib/utils'

export function PokemonCard({ pokemon }: { pokemon: Pokemon }) {
  const name = capitalize(pokemon.name)
  return (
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
        <div className="flex flex-wrap justify-center gap-1">
          {pokemon.types.map((type) => (
            <Badge
              key={type}
              className={cn('capitalize', typeColors[type] ?? fallbackTypeColor)}
            >
              {type}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
