import { useState, type FormEvent } from 'react'
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import { Markdown } from '@/components/markdown'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { ApiError } from '@/lib/api'
import { formatScore, type Attempt } from '@/lib/types'
import { cn } from 'cn'

type Props = {
  attempt: Attempt
  onSubmit: (answers: Record<string, string>) => void
  submitting: boolean
  error: Error | null
  onRetake?: () => void
  retaking?: boolean
}

/**
 * Questionário ou prova: todas as questões de uma vez, entrega única, nota de 0 a 10 e
 * correção comentada de cada questão depois da entrega.
 */
export function AssessmentForm({ attempt, onSubmit, submitting, error, onRetake, retaking }: Props) {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const answered = Object.keys(answers).length
  const total = attempt.questions.length
  const fieldError = error instanceof ApiError ? error.fieldErrors.answers : undefined

  function submit(event: FormEvent) {
    event.preventDefault()
    onSubmit(answers)
  }

  return (
    <div className="grid gap-5">
      {attempt.submitted && attempt.score !== null && (
        <Alert className={attempt.passed ? 'border-primary/50' : undefined} role="status">
          {attempt.passed ? <CheckCircle2 aria-hidden /> : <XCircle aria-hidden />}
          <AlertTitle className="text-base">
            Nota {formatScore(attempt.score)} de 10 · {attempt.passed ? 'aprovado!' : `mínimo ${formatScore(attempt.passScore)}`}
          </AlertTitle>
          <AlertDescription>
            {attempt.passed
              ? 'Leia a correção abaixo: ela explica cada resposta.'
              : 'Revise a correção abaixo e tente de novo quando quiser: as questões mudam a cada tentativa da prova.'}
            {onRetake && (
              <Button size="sm" variant="outline" className="mt-3 w-fit" onClick={onRetake} disabled={retaking}>
                <RotateCcw aria-hidden /> {attempt.kind === 'EXAM' ? 'Refazer a prova' : 'Refazer o questionário'}
              </Button>
            )}
          </AlertDescription>
        </Alert>
      )}

      <form onSubmit={submit} className="grid gap-5">
        <ol className="grid gap-5">
          {attempt.questions.map((question, index) => {
            const chosen = attempt.submitted ? question.chosen : answers[question.id]
            const right = attempt.submitted && question.chosen === question.correctOption
            return (
              <li key={question.id} className="grid gap-2 rounded-xl border bg-card p-4">
                <fieldset disabled={attempt.submitted || submitting} className="grid gap-2">
                  <legend className="mb-1 flex gap-2 font-medium">
                    <span className="text-muted-foreground">{index + 1}.</span>
                    <Markdown inline>{question.prompt}</Markdown>
                  </legend>
                  {question.options.map((option) => {
                    const isCorrect = attempt.submitted && option.key === question.correctOption
                    const isWrongChoice = attempt.submitted && option.key === question.chosen && !isCorrect
                    return (
                      <label
                        key={option.key}
                        className={cn(
                          'flex cursor-pointer items-start gap-3 rounded-lg border p-2.5 text-sm has-[:checked]:border-primary has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50',
                          isCorrect && 'border-primary bg-primary/10',
                          isWrongChoice && 'border-destructive/60 bg-destructive/5',
                          attempt.submitted && 'cursor-default',
                        )}
                      >
                        <input
                          type="radio"
                          name={question.id}
                          value={option.key}
                          checked={chosen === option.key}
                          onChange={() => setAnswers({ ...answers, [question.id]: option.key })}
                          className="mt-0.5 accent-[var(--primary)]"
                        />
                        <span className="font-mono text-muted-foreground">{option.key})</span>
                        <span className="flex-1">
                          <Markdown inline>{option.text}</Markdown>
                        </span>
                        {isCorrect && <CheckCircle2 className="size-4 text-primary" aria-label="Resposta correta" />}
                        {isWrongChoice && <XCircle className="size-4 text-destructive" aria-label="Sua resposta" />}
                      </label>
                    )
                  })}
                </fieldset>
                {attempt.submitted && question.explanation && (
                  <p className={cn('text-sm', right ? 'text-muted-foreground' : 'text-foreground')}>
                    <span className="font-medium">{right ? 'Certo. ' : 'Correção: '}</span>
                    <Markdown inline>{question.explanation}</Markdown>
                  </p>
                )}
              </li>
            )
          })}
        </ol>

        {!attempt.submitted && (
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={submitting || answered === 0}>
              Entregar ({answered} de {total} respondidas)
            </Button>
            {(fieldError || error) && (
              <p role="alert" className="text-sm text-destructive">
                {fieldError ?? error?.message}
              </p>
            )}
          </div>
        )}
      </form>
    </div>
  )
}
