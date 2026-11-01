import { useId, useState, type FormEvent } from 'react'
import { CheckCircle2, HelpCircle, Lightbulb, XCircle } from 'lucide-react'
import { Markdown } from '@/components/markdown'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import type { Challenge } from '@/lib/types'
import { cn } from 'cn'
import { useChallengeAction } from './use-player'

/**
 * Quem não sabe a resposta nunca fica preso: pode pedir dicas uma a uma e, quando quiser,
 * ver a solução comentada. Antes da solução, o card sugere uma dica (sem obrigar).
 */
export function ChallengeCard({ missionId, challenge }: { missionId: string; challenge: Challenge }) {
  const action = useChallengeAction(missionId, challenge.id)
  const [selected, setSelected] = useState<string>()
  const [confirmingGiveUp, setConfirmingGiveUp] = useState(false)
  const name = useId()

  const resolved = challenge.status !== 'OPEN'
  const lastAttempt = challenge.attempts.at(-1)
  const triedWrong = new Set(challenge.attempts.filter((a) => !a.correct).map((a) => a.option))
  const hintsLeft = challenge.hintsTotal - challenge.hints.length

  function submit(event: FormEvent) {
    event.preventDefault()
    if (selected) action.mutate({ type: 'answer', option: selected })
  }

  function revealHint() {
    setConfirmingGiveUp(false)
    action.mutate({ type: 'hint' })
  }

  return (
    <section aria-label="Desafio" className="grid gap-4 rounded-xl border bg-card p-4">
      <Markdown>{challenge.prompt}</Markdown>

      <form onSubmit={submit} className="grid gap-3">
        <fieldset className="grid gap-2" disabled={resolved || action.isPending}>
          <legend className="mb-1 text-sm font-medium">Escolha uma alternativa</legend>
          {challenge.options.map((option) => {
            const feedback = challenge.resolution?.options.find((o) => o.key === option.key)
            return (
              <label
                key={option.key}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50',
                  feedback?.correct && 'border-primary bg-primary/10',
                  triedWrong.has(option.key) && !feedback?.correct && 'opacity-70',
                  resolved && 'cursor-default',
                )}
              >
                <input
                  type="radio"
                  name={name}
                  value={option.key}
                  checked={selected === option.key}
                  onChange={() => setSelected(option.key)}
                  className="mt-0.5 accent-[var(--primary)]"
                />
                <span className="font-mono text-muted-foreground">{option.key})</span>
                <span className="flex-1">
                  <Markdown inline>{option.text}</Markdown>
                </span>
                {feedback?.correct && <CheckCircle2 className="size-4 text-primary" aria-label="Correta" />}
                {triedWrong.has(option.key) && !feedback?.correct && (
                  <XCircle className="size-4 text-destructive" aria-label="Você já tentou esta" />
                )}
              </label>
            )
          })}
        </fieldset>

        {!resolved && (
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={!selected || action.isPending}>
              Responder
            </Button>
            <Button type="button" variant="outline" onClick={revealHint} disabled={hintsLeft === 0 || action.isPending}>
              <Lightbulb aria-hidden />
              {hintsLeft === 0 ? 'Sem mais dicas' : `Pedir dica (${challenge.hints.length + 1} de ${challenge.hintsTotal})`}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setConfirmingGiveUp(true)} disabled={action.isPending}>
              <HelpCircle aria-hidden /> Não sei
            </Button>
          </div>
        )}
      </form>

      <div aria-live="polite" className="grid gap-3">
        {challenge.hints.length > 0 && (
          <ol className="grid gap-2 text-sm">
            {challenge.hints.map((hint, index) => (
              <li key={index} className="flex gap-2 rounded-lg bg-muted p-3">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <span>
                  <span className="font-medium">Dica {index + 1}: </span>
                  {hint}
                </span>
              </li>
            ))}
          </ol>
        )}

        {lastAttempt && !resolved && !lastAttempt.correct && (
          <Alert>
            <XCircle aria-hidden />
            <AlertTitle>Ainda não, e tudo bem errar aqui.</AlertTitle>
            <AlertDescription>
              <Markdown>{lastAttempt.explanation}</Markdown>
              <p className="mt-2">Tente outra alternativa, peça uma dica ou, se preferir, veja a solução.</p>
            </AlertDescription>
          </Alert>
        )}

        {confirmingGiveUp && !resolved && (
          <Alert>
            <HelpCircle aria-hidden />
            <AlertTitle>Quer ver a solução comentada?</AlertTitle>
            <AlertDescription>
              <p>
                {hintsLeft > 0
                  ? 'Uma dica costuma bastar para destravar, e pensar mais um pouco ajuda a fixar. Mas a escolha é sua.'
                  : 'Você já viu todas as dicas. Ver a solução agora também é aprender.'}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {hintsLeft > 0 && (
                  <Button size="sm" variant="outline" onClick={revealHint}>
                    Ver uma dica
                  </Button>
                )}
                <Button size="sm" onClick={() => action.mutate({ type: 'solution' })}>
                  Mostrar a solução
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirmingGiveUp(false)}>
                  Continuar tentando
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {action.isError && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{action.error.message}</AlertDescription>
          </Alert>
        )}

        {challenge.resolution && <Resolution challenge={challenge} />}
      </div>
    </section>
  )
}

function Resolution({ challenge }: { challenge: Challenge }) {
  const resolution = challenge.resolution!
  const solved = challenge.status === 'SOLVED'
  const hints = challenge.hints.length
  return (
    <div className="grid gap-4">
      <Alert className={solved ? 'border-primary/50' : undefined}>
        {solved ? <CheckCircle2 aria-hidden /> : <HelpCircle aria-hidden />}
        <AlertTitle>
          {solved
            ? `Isso mesmo!${hints > 0 ? ` (com ${hints} ${hints === 1 ? 'dica' : 'dicas'})` : ''}`
            : 'Tudo bem não saber. Ver a solução comentada também é aprender.'}
        </AlertTitle>
        <AlertDescription>
          {solved
            ? 'Leia a solução comentada: ela mostra o raciocínio e as alternativas.'
            : 'Antes de seguir, tente explicar com suas palavras por que a resposta certa funciona.'}
        </AlertDescription>
      </Alert>
      <div>
        <h4 className="mb-2 font-semibold">Solução comentada</h4>
        <Markdown>{resolution.solution}</Markdown>
      </div>
      <div>
        <h4 className="mb-2 font-semibold">Por que cada alternativa</h4>
        <ul className="grid gap-2 text-sm">
          {resolution.options.map((option) => (
            <li key={option.key} className="flex gap-2">
              {option.correct ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-label="Correta" />
              ) : (
                <XCircle className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-label="Incorreta" />
              )}
              <span>
                <span className="font-mono">{option.key})</span> <Markdown inline>{option.explanation}</Markdown>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h4 className="mb-2 font-semibold">Erros comuns</h4>
        <Markdown className="text-sm">{resolution.commonMistakes}</Markdown>
      </div>
    </div>
  )
}
