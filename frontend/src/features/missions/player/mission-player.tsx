import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Flag } from 'lucide-react'
import { Markdown } from '@/components/markdown'
import { ErrorState, LoadingState } from '@/components/query-state'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { claimLabels, stepKindLabels, type MissionSummary, type Step } from '@/lib/types'
import { useAssessment } from '@/features/assessments/use-assessment'
import { ChallengeCard } from './challenge-card'
import { MissionComplete } from './mission-complete'
import { QuizSection } from './quiz-section'
import { useCompleteMission, useMoveTo, useSteps } from './use-player'

type Props = {
  mission: MissionSummary
  /** Texto e ação do botão final (voltar para Hoje ou para a escola). */
  exitLabel: string
  onExit: () => void
}

/**
 * Player das etapas da missão, aberto como caderno sobre a escola.
 */
export function MissionPlayer({ mission, exitLabel, onExit }: Props) {
  const steps = useSteps(mission.id)
  const moveTo = useMoveTo(mission.id)
  const complete = useCompleteMission(mission.id)
  const quiz = useAssessment(`/missions/${mission.id}/quiz`).latest
  const [current, setCurrent] = useState(Math.max(1, mission.currentStep))
  const [finished, setFinished] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    heading.current?.focus()
  }, [current])

  if (steps.isPending) return <LoadingState label="Abrindo o caderno…" />
  if (steps.isError) return <ErrorState message={steps.error.message} onRetry={() => steps.refetch()} />

  const all = steps.data
  if (finished) return <MissionComplete steps={all} exitLabel={exitLabel} onExit={onExit} />

  const step = all.find((s) => s.position === current) ?? all[0]
  const isLast = step.position === all.length
  const blocked = step.challenge !== null && step.challenge.status === 'OPEN'
  const completed = mission.state === 'COMPLETED'
  const quizSubmitted = quiz.data?.submitted === true

  function go(position: number) {
    moveTo.mutate(position, { onSuccess: () => setCurrent(position) })
  }

  return (
    <article className="grid gap-6">
      <header className="grid gap-2">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Etapa {step.position} de {all.length} · {stepKindLabels[step.kind]}
          </span>
          {completed && <Badge variant="secondary">Missão concluída</Badge>}
        </div>
        <Progress value={(step.position / all.length) * 100} aria-label={`Etapa ${step.position} de ${all.length}`} />
      </header>

      <StepContent step={step} missionId={mission.id} headingRef={heading} />
      {isLast && <QuizSection missionId={mission.id} />}

      {(moveTo.isError || complete.isError) && (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{(moveTo.error ?? complete.error)?.message}</AlertDescription>
        </Alert>
      )}

      <nav aria-label="Etapas" className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <Button variant="outline" onClick={() => go(step.position - 1)} disabled={step.position === 1 || moveTo.isPending}>
          <ArrowLeft aria-hidden /> Anterior
        </Button>
        {isLast && !completed && !quizSubmitted && (
          <p className="order-last w-full text-sm text-muted-foreground sm:order-none sm:w-auto">
            Entregue o questionário para concluir a aula.
          </p>
        )}
        {blocked && (
          <p className="order-last w-full text-sm text-muted-foreground sm:order-none sm:w-auto">
            Responda, peça uma dica ou veja a solução para seguir.
          </p>
        )}
        {isLast ? (
          completed ? (
            <Button onClick={onExit}>{exitLabel}</Button>
          ) : (
            <Button
              onClick={() => complete.mutate(undefined, { onSuccess: () => setFinished(true) })}
              disabled={complete.isPending || !quizSubmitted}
              title={quizSubmitted ? undefined : 'Entregue o questionário para concluir'}
            >
              <Flag aria-hidden /> Concluir aula
            </Button>
          )
        ) : (
          <Button onClick={() => go(step.position + 1)} disabled={blocked || moveTo.isPending}>
            Próxima <ArrowRight aria-hidden />
          </Button>
        )}
      </nav>
    </article>
  )
}

function StepContent({
  step,
  missionId,
  headingRef,
}: {
  step: Step
  missionId: string
  headingRef: React.RefObject<HTMLHeadingElement | null>
}) {
  return (
    <section className="grid gap-4">
      <div className="grid gap-2">
        <Badge variant="outline" className="w-fit">
          {claimLabels[step.claimKind]}
        </Badge>
        <h2 ref={headingRef} tabIndex={-1} className="text-xl font-semibold tracking-tight outline-none">
          {step.title}
        </h2>
      </div>
      <Markdown>{step.body}</Markdown>
      {step.challenge && <ChallengeCard key={step.challenge.id} missionId={missionId} challenge={step.challenge} />}
      {step.sources.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Fontes desta etapa:{' '}
          {step.sources.map((source, index) => (
            <span key={source.url}>
              {index > 0 && ' · '}
              <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                {source.title}
              </a>
            </span>
          ))}
        </p>
      )}
    </section>
  )
}
