import { useEffect, useRef } from 'react'
import { PartyPopper } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Step } from '@/lib/types'

export function MissionComplete({ steps, exitLabel, onExit }: { steps: Step[]; exitLabel: string; onExit: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  const challenges = steps.flatMap((s) => (s.challenge ? [s.challenge] : []))
  const solved = challenges.filter((c) => c.status === 'SOLVED')
  const firstTry = solved.filter((c) => c.hints.length === 0 && c.attempts.length === 1).length
  const withSolution = challenges.length - solved.length

  useEffect(() => {
    heading.current?.focus()
  }, [])

  return (
    <section className="grid justify-items-center gap-4 py-8 text-center">
      <PartyPopper className="size-10 text-primary" aria-hidden />
      <h2 ref={heading} tabIndex={-1} className="text-2xl font-semibold tracking-tight outline-none">
        Missão concluída!
      </h2>
      <ul className="grid gap-1 text-muted-foreground">
        <li>
          {solved.length} de {challenges.length} desafios resolvidos por você
          {firstTry > 0 && ` (${firstTry} de primeira, sem dica)`}
        </li>
        {withSolution > 0 && (
          <li>
            {withSolution} com a solução comentada: vale tentar explicar esses com suas palavras.
          </li>
        )}
      </ul>
      <Button size="lg" onClick={onExit}>
        {exitLabel}
      </Button>
    </section>
  )
}
