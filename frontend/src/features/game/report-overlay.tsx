import { useQuery } from '@tanstack/react-query'
import { CheckCircle2, Circle, Lock, NotebookTabs } from 'lucide-react'
import { ErrorState, LoadingState } from '@/components/query-state'
import { Badge } from '@/components/ui/badge'
import { api } from '@/lib/api'
import { formatScore, type Journey, type LevelView } from '@/lib/types'
import { GameOverlay } from './game-overlay'

const levelStatus: Record<LevelView['status'], string> = {
  LOCKED: 'Bloqueado',
  IN_PROGRESS: 'Em andamento',
  COMPLETED: 'Concluído',
}

/** Boletim: nota de cada questionário, melhor nota da prova e situação do projeto, por nível. */
export function ReportOverlay({ onClose }: { onClose: () => void }) {
  const journey = useQuery({ queryKey: ['journey'], queryFn: () => api<Journey>('/journey') })

  return (
    <GameOverlay title="Boletim" icon={<NotebookTabs className="size-4 shrink-0" aria-hidden />} onClose={onClose}>
      {journey.isPending && <LoadingState />}
      {journey.isError && <ErrorState message={journey.error.message} onRetry={() => journey.refetch()} />}
      {journey.data && (
        <div className="grid gap-8">
          {journey.data.levels.map((level) => (
            <section key={level.id} aria-labelledby={`nivel-${level.position}`} className="grid gap-3">
              <header className="flex flex-wrap items-center gap-2">
                <h3 id={`nivel-${level.position}`} className="text-lg font-semibold">
                  {level.title}
                </h3>
                <Badge variant={level.status === 'COMPLETED' ? 'default' : 'secondary'}>{levelStatus[level.status]}</Badge>
              </header>
              {level.status === 'LOCKED' ? (
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Lock className="size-4" aria-hidden /> Abre quando o nível anterior for concluído.
                </p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="py-2 font-medium">Etapa</th>
                      <th className="py-2 text-right font-medium">Nota</th>
                    </tr>
                  </thead>
                  <tbody>
                    {level.lessons.map((lesson) => (
                      <tr key={lesson.missionId} className="border-b">
                        <td className="flex items-center gap-2 py-2">
                          {lesson.completed ? (
                            <CheckCircle2 className="size-4 text-primary" aria-label="Concluída" />
                          ) : (
                            <Circle className="size-4 text-muted-foreground" aria-label="Pendente" />
                          )}
                          Questionário · {lesson.title}
                        </td>
                        <td className="py-2 text-right">{lesson.quizBestScore === null ? '—' : formatScore(lesson.quizBestScore)}</td>
                      </tr>
                    ))}
                    <tr className="border-b font-medium">
                      <td className="py-2">Prova final (mínimo {formatScore(level.passScore)})</td>
                      <td className="py-2 text-right">{level.exam.bestScore === null ? '—' : formatScore(level.exam.bestScore)}</td>
                    </tr>
                    {level.project && (
                      <tr>
                        <td className="py-2">{level.project.title}</td>
                        <td className="py-2 text-right">{level.project.status === 'DONE' ? 'Entregue' : '—'}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </section>
          ))}
        </div>
      )}
    </GameOverlay>
  )
}
