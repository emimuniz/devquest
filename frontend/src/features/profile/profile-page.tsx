import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FormField } from '@/components/form-field'
import { describedFieldProps, nativeSelectClass } from '@/components/form-field-props'
import { ErrorState, LoadingState } from '@/components/query-state'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { meQueryKey, useMe } from '@/features/auth/use-me'
import { api, ApiError } from '@/lib/api'
import { languageLabels, levelLabels, type Me, type ProgrammingLanguage, type TechnicalLevel } from '@/lib/types'

type ProfileBody = Pick<Me, 'displayName' | 'technicalLevel' | 'preferredLanguage' | 'dailyMinutes' | 'goals'>

export function ProfilePage() {
  const me = useMe()
  const queryClient = useQueryClient()
  const [saved, setSaved] = useState(false)

  const save = useMutation({
    mutationFn: (body: ProfileBody) => api<Me>('/me/profile', { method: 'PUT', body }),
    onSuccess: (user) => {
      queryClient.setQueryData(meQueryKey, user)
      queryClient.invalidateQueries({ queryKey: ['today'] })
      setSaved(true)
    },
  })

  if (me.isPending) return <LoadingState />
  if (me.isError || !me.data) return <ErrorState message={me.error?.message ?? 'Perfil indisponível.'} />

  const user = me.data
  const fieldErrors = save.error instanceof ApiError ? save.error.fieldErrors : {}

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaved(false)
    const form = new FormData(event.currentTarget)
    save.mutate({
      displayName: String(form.get('displayName')),
      technicalLevel: String(form.get('technicalLevel')) as TechnicalLevel,
      preferredLanguage: String(form.get('preferredLanguage')) as ProgrammingLanguage,
      dailyMinutes: Number(form.get('dailyMinutes')),
      goals: String(form.get('goals') ?? ''),
    })
  }

  return (
    <div className="grid gap-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Seu perfil</h1>
        <p className="text-muted-foreground">{user.email}</p>
      </header>
      <form onSubmit={submit} className="grid max-w-md gap-4" noValidate>
        <FormField id="displayName" label="Nome de exibição" error={fieldErrors.displayName}>
          <Input defaultValue={user.displayName} required {...describedFieldProps('displayName', fieldErrors.displayName)} />
        </FormField>
        <FormField id="technicalLevel" label="Nível técnico" error={fieldErrors.technicalLevel}>
          <select
            className={nativeSelectClass}
            defaultValue={user.technicalLevel}
            {...describedFieldProps('technicalLevel', fieldErrors.technicalLevel)}
          >
            {Object.entries(levelLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </FormField>
        <FormField
          id="preferredLanguage"
          label="Linguagem dos exemplos"
          error={fieldErrors.preferredLanguage}
          hint="Usada nos exemplos de código das missões."
        >
          <select
            className={nativeSelectClass}
            defaultValue={user.preferredLanguage}
            {...describedFieldProps(
              'preferredLanguage',
              fieldErrors.preferredLanguage,
              'Usada nos exemplos de código das missões.',
            )}
          >
            {Object.entries(languageLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="dailyMinutes" label="Minutos por dia" error={fieldErrors.dailyMinutes} hint="Entre 5 e 180.">
          <Input
            type="number"
            min={5}
            max={180}
            step={5}
            defaultValue={user.dailyMinutes}
            {...describedFieldProps('dailyMinutes', fieldErrors.dailyMinutes, 'Entre 5 e 180.')}
          />
        </FormField>
        <FormField id="goals" label="Objetivos (opcional)" error={fieldErrors.goals}>
          <Textarea
            defaultValue={user.goals ?? ''}
            maxLength={500}
            placeholder="Ex.: me preparar para entrevistas de backend"
            {...describedFieldProps('goals', fieldErrors.goals)}
          />
        </FormField>
        {save.error && Object.keys(fieldErrors).length === 0 && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{save.error.message}</AlertDescription>
          </Alert>
        )}
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? 'Salvando…' : 'Salvar'}
          </Button>
          <p role="status" className="text-sm text-muted-foreground">
            {saved ? 'Perfil salvo.' : ''}
          </p>
        </div>
      </form>
    </div>
  )
}
