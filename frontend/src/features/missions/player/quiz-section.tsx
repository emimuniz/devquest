import { ClipboardCheck } from 'lucide-react'
import { ErrorState, LoadingState } from '@/components/query-state'
import { Button } from '@/components/ui/button'
import { AssessmentForm } from '@/features/assessments/assessment-form'
import { useAssessment } from '@/features/assessments/use-assessment'

/** Questionário que fecha a aula. Entregá-lo (com qualquer nota) é o que permite concluir. */
export function QuizSection({ missionId }: { missionId: string }) {
  const { latest, start, submit } = useAssessment(`/missions/${missionId}/quiz`)

  if (latest.isPending) return <LoadingState label="Carregando o questionário…" />
  if (latest.isError) return <ErrorState message={latest.error.message} onRetry={() => latest.refetch()} />

  const attempt = latest.data
  return (
    <section aria-labelledby="questionario" className="grid gap-4 rounded-xl border-2 border-dashed p-4">
      <header className="grid gap-1">
        <h3 id="questionario" className="flex items-center gap-2 text-lg font-semibold">
          <ClipboardCheck className="size-5 text-primary" aria-hidden /> Questionário da aula
        </h3>
        <p className="text-sm text-muted-foreground">
          Responda sem consultar: é assim que se descobre o que ficou. A nota vai para o seu boletim e você pode refazer.
        </p>
      </header>
      {!attempt ? (
        <Button className="w-fit" onClick={() => start.mutate()} disabled={start.isPending}>
          Começar o questionário
        </Button>
      ) : (
        <AssessmentForm
          key={attempt.id}
          attempt={attempt}
          onSubmit={(answers) => submit.mutate({ id: attempt.id, answers })}
          submitting={submit.isPending}
          error={submit.error ?? start.error}
          onRetake={() => start.mutate()}
          retaking={start.isPending}
        />
      )}
    </section>
  )
}
