import { Badge } from '@/components/ui/badge'
import { fallbackTypeColor, typeColors } from '@/lib/typeColors'
import { cn } from '@/lib/utils'

interface PokemonTypeBadgesProps {
  types: string[]
  className?: string
}

export function PokemonTypeBadges({ types, className }: PokemonTypeBadgesProps) {
  return (
    <div className={cn('flex flex-wrap justify-center gap-1', className)}>
      {types.map((type) => (
        <Badge
          key={type}
          className={cn('capitalize', typeColors[type] ?? fallbackTypeColor)}
        >
          {type}
        </Badge>
      ))}
    </div>
  )
}
