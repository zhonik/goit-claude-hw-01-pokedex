import { SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface EmptyStateProps {
  query: string
  onClear: () => void
}

export function EmptyState({ query, onClear }: EmptyStateProps) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center"
    >
      <SearchX aria-hidden="true" className="size-8 text-muted-foreground" />
      <p className="text-base font-medium">
        За запитом «{query}» покемонів не знайдено
      </p>
      <Button variant="outline" onClick={onClear}>
        Очистити пошук
      </Button>
    </div>
  )
}
