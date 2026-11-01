import type { FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { FormField } from '@/components/form-field'
import { describedFieldProps } from '@/components/form-field-props'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { api, ApiError } from '@/lib/api'
import type { Me } from '@/lib/types'
import { AuthCard } from './auth-card'
import { meQueryKey, useMe } from './use-me'

export function LoginPage() {
  const me = useMe()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/'

  const login = useMutation({
    mutationFn: (body: { email: string; password: string }) => api<Me>('/auth/login', { method: 'POST', body }),
    onSuccess: (user) => {
      queryClient.setQueryData(meQueryKey, user)
      navigate(from, { replace: true })
    },
  })

  if (me.data) return <Navigate to="/" replace />

  const fieldErrors = login.error instanceof ApiError ? login.error.fieldErrors : {}

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    login.mutate({ email: String(form.get('email')), password: String(form.get('password')) })
  }

  return (
    <AuthCard title="Bem-vindo de volta" description="Continue de onde parou.">
      <form onSubmit={submit} className="grid gap-4" noValidate>
        {login.error && Object.keys(fieldErrors).length === 0 && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{login.error.message}</AlertDescription>
          </Alert>
        )}
        <FormField id="email" label="E-mail" error={fieldErrors.email}>
          <Input type="email" autoComplete="email" required {...describedFieldProps('email', fieldErrors.email)} />
        </FormField>
        <FormField id="password" label="Senha" error={fieldErrors.password}>
          <Input
            type="password"
            autoComplete="current-password"
            required
            {...describedFieldProps('password', fieldErrors.password)}
          />
        </FormField>
        <Button type="submit" size="lg" disabled={login.isPending}>
          {login.isPending ? 'Entrando…' : 'Entrar'}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Ainda não tem conta?{' '}
          <Link to="/cadastro" className="font-medium text-primary underline-offset-4 hover:underline">
            Criar conta
          </Link>
        </p>
      </form>
    </AuthCard>
  )
}
