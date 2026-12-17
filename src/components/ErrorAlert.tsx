import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

interface ErrorAlertProps {
  title: string
  error: Error | null
  onRetry: () => void
}

export function ErrorAlert({ title, error, onRetry }: ErrorAlertProps) {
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
