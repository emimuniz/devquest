import type { FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, Navigate, useNavigate } from 'react-router'
import { FormField } from '@/components/form-field'
import { describedFieldProps, nativeSelectClass } from '@/components/form-field-props'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { api, ApiError } from '@/lib/api'
import { levelLabels, type Me, type TechnicalLevel } from '@/lib/types'
import { AuthCard } from './auth-card'
import { meQueryKey, useMe } from './use-me'

type RegisterBody = { displayName: string; email: string; password: string; technicalLevel: TechnicalLevel }

export function RegisterPage() {
  const me = useMe()
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const register = useMutation({
    mutationFn: (body: RegisterBody) => api<Me>('/auth/register', { method: 'POST', body }),
    onSuccess: (user) => {
      queryClient.setQueryData(meQueryKey, user)
      navigate('/', { replace: true })
    },
  })

  if (me.data) return <Navigate to="/" replace />

  const fieldErrors = register.error instanceof ApiError ? register.error.fieldErrors : {}

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    register.mutate({
      displayName: String(form.get('displayName')),
      email: String(form.get('email')),
      password: String(form.get('password')),
      technicalLevel: String(form.get('technicalLevel')) as TechnicalLevel,
    })
  }

  return (
    <AuthCard title="Comece sua jornada" description="Crie sua conta para receber sua primeira missão.">
      <form onSubmit={submit} className="grid gap-4" noValidate>
        {register.error && Object.keys(fieldErrors).length === 0 && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{register.error.message}</AlertDescription>
          </Alert>
        )}
        <FormField id="displayName" label="Como quer ser chamado?" error={fieldErrors.displayName}>
          <Input autoComplete="nickname" required {...describedFieldProps('displayName', fieldErrors.displayName)} />
        </FormField>
        <FormField id="email" label="E-mail" error={fieldErrors.email}>
          <Input type="email" autoComplete="email" required {...describedFieldProps('email', fieldErrors.email)} />
        </FormField>
        <FormField id="password" label="Senha" error={fieldErrors.password} hint="Entre 10 e 72 caracteres.">
          <Input
            type="password"
            autoComplete="new-password"
            required
            minLength={10}
            maxLength={72}
            {...describedFieldProps('password', fieldErrors.password, 'Entre 10 e 72 caracteres.')}
          />
        </FormField>
        <FormField
          id="technicalLevel"
          label="Seu nível hoje"
          error={fieldErrors.technicalLevel}
          hint="Serve para calibrar as missões. Você pode mudar depois."
        >
          <select
            className={nativeSelectClass}
            defaultValue="JUNIOR"
            {...describedFieldProps(
              'technicalLevel',
              fieldErrors.technicalLevel,
              'Serve para calibrar as missões. Você pode mudar depois.',
            )}
          >
            {Object.entries(levelLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </FormField>
        <Button type="submit" size="lg" disabled={register.isPending}>
          {register.isPending ? 'Criando conta…' : 'Criar conta'}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Já tem conta?{' '}
          <Link to="/entrar" className="font-medium text-primary underline-offset-4 hover:underline">
            Entrar
          </Link>
        </p>
      </form>
    </AuthCard>
  )
}
