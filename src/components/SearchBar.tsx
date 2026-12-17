import type { Ref } from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  /** Очищення: хрестик або Esc. Має повертати фокус у поле. */
  onClear: () => void
  inputRef?: Ref<HTMLInputElement>
}

export function SearchBar({ value, onChange, onClear, inputRef }: SearchBarProps) {
  return (
    <div className="relative w-full max-w-md">
      <label htmlFor="pokemon-search" className="sr-only">
        Пошук покемона за ім'ям
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        ref={inputRef}
        id="pokemon-search"
        type="search"
        autoComplete="off"
        spellCheck={false}
        placeholder="Пошук за ім'ям, напр. pikachu"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault()
            onClear()
          }
        }}
        className="pr-9 pl-9 [&::-webkit-search-cancel-button]:appearance-none"
      />
      {value && (
        <button
          type="button"
          aria-label="Очистити поле пошуку"
          onClick={onClear}
          className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}
