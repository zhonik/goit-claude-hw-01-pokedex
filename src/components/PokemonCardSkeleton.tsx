import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export function PokemonCardSkeleton() {
  return (
    <Card className="gap-3 py-4" aria-hidden="true">
      <CardContent className="flex flex-col items-center gap-3 px-4">
        <Skeleton className="aspect-square w-full rounded-lg" />
        <div className="flex w-full flex-col items-center gap-1">
          <Skeleton className="h-4 w-10" />
          <Skeleton className="h-6 w-24" />
        </div>
        <div className="flex gap-1">
          <Skeleton className="h-5 w-12 rounded-full" />
          <Skeleton className="h-5 w-12 rounded-full" />
        </div>
      </CardContent>
    </Card>
  )
}
