import { Fragment } from 'react'
import { ChevronRight } from 'lucide-react'
import { ErrorAlert } from '@/components/ErrorAlert'
import { PokemonTypeBadges } from '@/components/PokemonTypeBadges'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { usePokemonDetails } from '@/hooks/usePokemonDetails'
import { capitalize, formatNumber } from '@/lib/format'
import type { Pokemon, PokemonDetails } from '@/lib/pokeapi'
import { cn } from '@/lib/utils'

const MAX_STAT = 255

// Колір шкали за значенням: від червоного (слабко) до смарагдового (дуже сильно).
// Шкала лише ілюстрація (aria-hidden): саме число стоїть поруч.
function statColor(value: number): string {
  if (value < 50) return 'bg-red-500'
  if (value < 70) return 'bg-orange-500'
  if (value < 90) return 'bg-yellow-400'
  if (value < 110) return 'bg-lime-500'
  if (value < 130) return 'bg-green-500'
  return 'bg-emerald-500'
}

interface PokemonDetailsDialogProps {
  /** Ім'я відкритого покемона; порожнє — вікно закрите. */
  name: string
  /** Дані з картки, щоб шапка з'явилась одразу, до запиту. */
  preview?: Pokemon
  /**
   * Куди повернути фокус після закриття (картка, з якої відкрили). Radix
   * повертає фокус лише на DialogTrigger, а тут вікно відкривається без нього.
   */
  returnFocusRef?: React.RefObject<HTMLElement | null>
  onSelect: (name: string) => void
  onClose: () => void
}

export function PokemonDetailsDialog({
  name,
  preview,
  returnFocusRef,
  onSelect,
  onClose,
}: PokemonDetailsDialogProps) {
  const { details, status, error, retry } = usePokemonDetails(name)
  const head = details ?? preview
  const title = capitalize(head?.name ?? name)

  return (
    <Dialog open={name !== ''} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-h-[90vh] overflow-y-auto sm:max-w-xl"
        onCloseAutoFocus={(e) => {
          const target = returnFocusRef?.current
          if (target && target.isConnected) {
            e.preventDefault()
            target.focus()
          }
        }}
      >
        <DialogHeader className="items-center gap-3 text-center sm:text-center">
          <div className="flex size-40 items-center justify-center rounded-lg bg-muted">
            {head?.image ? (
              <img src={head.image} alt={title} className="size-36 object-contain" />
            ) : (
              <Skeleton className="size-36" />
            )}
          </div>
          {head && (
            <span className="text-sm font-medium text-muted-foreground">
              {formatNumber(head.id)}
            </span>
          )}
          <DialogTitle className="text-2xl">{title}</DialogTitle>
          <DialogDescription>
            {details?.genus ?? (status === 'loading' ? 'Завантаження…' : ' ')}
          </DialogDescription>
          {head && <PokemonTypeBadges types={head.types} />}
        </DialogHeader>

        {status === 'loading' && <DetailsSkeleton />}

        {status === 'error' && (
          <ErrorAlert
            title="Не вдалося завантажити деталі"
            error={error}
            onRetry={retry}
          />
        )}

        {status === 'success' && details && (
          <DetailsBody details={details} onSelect={onSelect} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">{title}</h3>
      {children}
    </section>
  )
}

function DetailsSkeleton() {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-4">
      <span className="sr-only">Завантаження деталей…</span>
      <Skeleton className="h-10 w-full" />
      <div className="grid grid-cols-3 gap-2">
        <Skeleton className="h-14" />
        <Skeleton className="h-14" />
        <Skeleton className="h-14" />
      </div>
      <Skeleton className="h-6 w-2/3" />
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton key={i} className="h-4 w-full" />
      ))}
      <Skeleton className="h-24 w-full" />
    </div>
  )
}

function DetailsBody({
  details,
  onSelect,
}: {
  details: PokemonDetails
  onSelect: (name: string) => void
}) {
  const statTotal = details.stats.reduce((sum, s) => sum + s.value, 0)
  const facts = [
    { label: 'Зріст', value: `${details.heightM.toLocaleString('uk-UA')} м` },
    { label: 'Вага', value: `${details.weightKg.toLocaleString('uk-UA')} кг` },
    { label: 'Базовий досвід', value: details.baseExperience ?? '—' },
  ]

  return (
    <div className="flex flex-col gap-5">
      {details.description && (
        <p className="text-sm text-muted-foreground">{details.description}</p>
      )}

      <dl className="grid grid-cols-3 gap-2 text-center">
        {facts.map((f) => (
          <div key={f.label} className="rounded-lg bg-muted px-2 py-2">
            <dt className="text-xs text-muted-foreground">{f.label}</dt>
            <dd className="text-sm font-semibold">{f.value}</dd>
          </div>
        ))}
      </dl>

      <Section title="Здібності">
        <div className="flex flex-wrap gap-1">
          {details.abilities.map((a) => (
            <Badge key={a.name} variant="outline" className="capitalize">
              {a.name.replace(/-/g, ' ')}
              {a.hidden && (
                <span className="font-normal text-muted-foreground normal-case">
                  (прихована)
                </span>
              )}
            </Badge>
          ))}
        </div>
      </Section>

      <Section title="Базові характеристики">
        <dl className="grid grid-cols-[5rem_2.5rem_1fr] items-center gap-x-2 gap-y-1.5 text-sm">
          {details.stats.map((s) => (
            <Fragment key={s.name}>
              <dt className="text-muted-foreground">{s.name}</dt>
              <dd className="text-right font-medium tabular-nums">{s.value}</dd>
              <dd className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <div
                  className={cn('h-full rounded-full', statColor(s.value))}
                  style={{ width: `${Math.min(100, (s.value / MAX_STAT) * 100)}%` }}
                />
              </dd>
            </Fragment>
          ))}
          <dt className="font-semibold">Сума</dt>
          <dd className="text-right font-semibold tabular-nums">{statTotal}</dd>
          <dd />
        </dl>
      </Section>

      {details.evolution.length > 0 && (
        <Section title="Еволюції">
          {details.evolution.length === 1 && details.evolution[0].length === 1 ? (
            <p className="text-sm text-muted-foreground">Цей покемон не еволюціонує.</p>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {details.evolution.map((stage, i) => (
                <Fragment key={i}>
                  {i > 0 && (
                    <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground" />
                  )}
                  <div className="flex flex-wrap justify-center gap-1">
                    {stage.map((m) => {
                      const current = m.id === details.id || m.name === details.name
                      return (
                        <button
                          key={m.name}
                          type="button"
                          onClick={() => onSelect(m.name)}
                          aria-current={current ? 'true' : undefined}
                          aria-label={`Деталі: ${capitalize(m.name)}`}
                          className={cn(
                            'flex w-20 cursor-pointer flex-col items-center gap-1 rounded-lg border p-1 text-xs transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                            current && 'border-primary bg-muted font-semibold',
                          )}
                        >
                          <img src={m.image} alt="" loading="lazy" className="size-14 object-contain" />
                          <span className="truncate">{capitalize(m.name)}</span>
                        </button>
                      )
                    })}
                  </div>
                </Fragment>
              ))}
            </div>
          )}
        </Section>
      )}
    </div>
  )
}
