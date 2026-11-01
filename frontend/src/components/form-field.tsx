import type { ReactNode } from 'react'
import { Label } from '@/components/ui/label'

type Props = {
  id: string
  label: string
  error?: string
  hint?: string
  children: ReactNode
}

/**
 * Rótulo, dica e erro associados ao campo via aria-describedby.
 * O campo filho deve usar as props de describedFieldProps (form-field-props.ts).
 */
export function FormField({ id, label, error, hint, children }: Props) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
