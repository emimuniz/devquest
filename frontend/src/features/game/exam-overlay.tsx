import { useQuery } from '@tanstack/react-query'
import { GraduationCap } from 'lucide-react'
import { ErrorState, LoadingState } from '@/components/query-state'
import { Button } from '@/components/ui/button'
import { AssessmentForm } from '@/features/assessments/assessment-form'
import { useAssessment } from '@/features/assessments/use-assessment'
import { api } from '@/lib/api'
import { formatScore, type Journey } from '@/lib/types'
import { GameOverlay } from './game-overlay'

/** Prova final do nível: questões sorteadas, nota mínima, pode refazer. Aprovação libera o projeto. */
export function ExamOverlay({ levelId, onClose, onOpenProject }: { levelId: string; onClose: () => void; onOpenProject: () => void }) {
  const journey = useQuery({ queryKey: ['journey'], queryFn: () => api<Journey>('/journey') })
  const { latest, start, submit } = useAssessment(`/levels/${levelId}/exam`)
  const level = journey.data?.levels.find((l) => l.id === levelId)

  return (
    <GameOverlay title={`Prova final${level ? ` · ${level.title}` : ''}`} icon={<GraduationCap className="size-4 shrink-0" aria-hidden />} onClose={onClose}>
      {(journey.isPending || latest.isPending) && <LoadingState label="Preparando a prova…" />}
      {journey.isError && <ErrorState message={journey.error.message} onRetry={() => journey.refetch()} />}
      {level && latest.isSuccess && (
        <div className="grid gap-6">
          <header className="grid gap-2">
            <h3 className="text-xl font-semibold">Prova final do Nível {level.position}</h3>
            <p className="text-muted-foreground">
              {level.exam.questionCount} questões sorteadas do conteúdo do nível. Nota mínima para aprovação:{' '}
              <strong>{formatScore(level.passScore)}</strong>. Não passou? Revise e refaça: as questões mudam a cada tentativa.
            </p>
            {level.exam.bestScore !== null && (
              <p className="text-sm">
                Sua melhor nota: <strong>{formatScore(level.exam.bestScore)}</strong> em {level.exam.attempts}{' '}
                {level.exam.attempts === 1 ? 'tentativa' : 'tentativas'}.
              </p>
            )}
          </header>

          {level.exam.status === 'LOCKED' ? (
            <p>A prova abre quando todas as aulas do nível estiverem concluídas.</p>
          ) : !latest.data ? (
            <Button size="lg" className="w-fit" onClick={() => start.mutate()} disabled={start.isPending}>
              Começar a prova
            </Button>
          ) : (
            <>
              <AssessmentForm
                key={latest.data.id}
                attempt={latest.data}
                onSubmit={(answers) => submit.mutate({ id: latest.data!.id, answers })}
                submitting={submit.isPending}
                error={submit.error ?? start.error}
                onRetake={latest.data.passed ? undefined : () => start.mutate()}
                retaking={start.isPending}
              />
              {latest.data.passed && (
                <Button size="lg" className="w-fit" onClick={onOpenProject}>
                  Ir para o projeto do nível
                </Button>
              )}
            </>
          )}
        </div>
      )}
    </GameOverlay>
  )
}
