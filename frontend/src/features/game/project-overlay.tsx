import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, Hammer } from 'lucide-react'
import { FormField } from '@/components/form-field'
import { describedFieldProps } from '@/components/form-field-props'
import { Markdown } from '@/components/markdown'
import { ErrorState, LoadingState } from '@/components/query-state'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { api, ApiError } from '@/lib/api'
import type { ProjectDetail } from '@/lib/types'
import { GameOverlay } from './game-overlay'

type Body = { repoUrl: string; confirmedRequirements: number[]; answers: string[] }

/**
 * Projeto do nível: enunciado, checklist de requisitos, link do repositório e reflexão. Entregar
 * conclui o nível e libera o próximo.
 */
export function ProjectOverlay({ levelId, onClose }: { levelId: string; onClose: () => void }) {
  const queryClient = useQueryClient()
  const key = ['project', levelId]
  const project = useQuery({ queryKey: key, queryFn: () => api<ProjectDetail>(`/levels/${levelId}/project`) })
  const submit = useMutation({
    mutationFn: (body: Body) => api<ProjectDetail>(`/levels/${levelId}/project/submission`, { method: 'PUT', body }),
    onSuccess: (detail) => {
      queryClient.setQueryData(key, detail)
      queryClient.invalidateQueries({ queryKey: ['today'] })
      queryClient.invalidateQueries({ queryKey: ['journey'] })
    },
  })
  const [checked, setChecked] = useState<number[]>()

  return (
    <GameOverlay title={project.data?.title ?? 'Projeto do nível'} icon={<Hammer className="size-4 shrink-0" aria-hidden />} onClose={onClose}>
      {project.isPending && <LoadingState label="Abrindo o projeto…" />}
      {project.isError && <ErrorState message={project.error.message} onRetry={() => project.refetch()} />}
      {project.data && (
        <ProjectForm
          project={project.data}
          checked={checked ?? (project.data.submission ? project.data.requirements.map((_, i) => i + 1) : [])}
          onToggle={(position) => {
            const current = checked ?? []
            setChecked(current.includes(position) ? current.filter((p) => p !== position) : [...current, position])
          }}
          onSubmit={(body) => submit.mutate(body)}
          submitting={submit.isPending}
          error={submit.error}
          justSubmitted={submit.isSuccess}
          onClose={onClose}
        />
      )}
    </GameOverlay>
  )
}

function ProjectForm({
  project,
  checked,
  onToggle,
  onSubmit,
  submitting,
  error,
  justSubmitted,
  onClose,
}: {
  project: ProjectDetail
  checked: number[]
  onToggle: (position: number) => void
  onSubmit: (body: Body) => void
  submitting: boolean
  error: Error | null
  justSubmitted: boolean
  onClose: () => void
}) {
  const fieldErrors = error instanceof ApiError ? error.fieldErrors : {}
  const locked = project.status === 'LOCKED'

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    onSubmit({
      repoUrl: String(form.get('repoUrl') ?? ''),
      confirmedRequirements: checked,
      answers: project.questions.map((_, i) => String(form.get(`answer-${i}`) ?? '')),
    })
  }

  return (
    <div className="grid gap-6">
      {justSubmitted && (
        <Alert className="border-primary/50" role="status">
          <CheckCircle2 aria-hidden />
          <AlertTitle className="text-base">Nível concluído!</AlertTitle>
          <AlertDescription>
            Projeto entregue. O próximo nível já está liberado.
            <Button size="sm" className="mt-3 w-fit" onClick={onClose}>
              Voltar para a escola
            </Button>
          </AlertDescription>
        </Alert>
      )}
      <Markdown>{project.brief}</Markdown>
      {locked ? (
        <Alert>
          <AlertDescription>O projeto abre depois da aprovação na prova final do nível.</AlertDescription>
        </Alert>
      ) : (
        <form onSubmit={submit} className="grid gap-5" noValidate>
          <fieldset className="grid gap-2">
            <legend className="mb-1 font-semibold">Requisitos: confirme cada um</legend>
            {project.requirements.map((requirement, index) => (
              <label key={index} className="flex items-start gap-3 rounded-lg border p-2.5 text-sm has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50">
                <input
                  type="checkbox"
                  checked={checked.includes(index + 1)}
                  onChange={() => onToggle(index + 1)}
                  className="mt-0.5 accent-[var(--primary)]"
                />
                <Markdown inline>{requirement}</Markdown>
              </label>
            ))}
            {fieldErrors.requirements && <p className="text-sm text-destructive">{fieldErrors.requirements}</p>}
          </fieldset>
          <FormField id="repoUrl" label="Link do repositório" error={fieldErrors.repoUrl}>
            <Input
              type="url"
              placeholder="https://github.com/voce/projeto"
              defaultValue={project.submission?.repoUrl}
              {...describedFieldProps('repoUrl', fieldErrors.repoUrl)}
            />
          </FormField>
          {project.questions.map((question, index) => (
            <FormField key={index} id={`answer-${index}`} label={question} error={index === 0 ? fieldErrors.answers : undefined}>
              <Textarea
                rows={3}
                defaultValue={project.submission?.answers[index]}
                {...describedFieldProps(`answer-${index}`, index === 0 ? fieldErrors.answers : undefined)}
              />
            </FormField>
          ))}
          {error && Object.keys(fieldErrors).length === 0 && (
            <p role="alert" className="text-sm text-destructive">
              {error.message}
            </p>
          )}
          <Button type="submit" size="lg" className="w-fit" disabled={submitting}>
            {project.submission ? 'Atualizar entrega' : 'Entregar projeto'}
          </Button>
        </form>
      )}
    </div>
  )
}
