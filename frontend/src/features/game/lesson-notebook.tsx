import { useQuery } from '@tanstack/react-query'
import { BookOpen } from 'lucide-react'
import { ErrorState, LoadingState } from '@/components/query-state'
import { MissionPlayer } from '@/features/missions/player/mission-player'
import { SourceList } from '@/features/missions/source-list'
import { api } from '@/lib/api'
import type { MissionDetail } from '@/lib/types'
import { GameOverlay } from './game-overlay'

/**
 * A aula: o player da missão aberto como um caderno sobre a escola, com as fontes no fim.
 */
export function LessonNotebook({ missionId, onClose }: { missionId: string; onClose: () => void }) {
  const detail = useQuery({
    queryKey: ['mission', missionId],
    queryFn: () => api<MissionDetail>(`/missions/${missionId}`),
  })

  return (
    <GameOverlay
      title={`Caderno · ${detail.data?.mission.title ?? 'Aula'}`}
      icon={<BookOpen className="size-4 shrink-0" aria-hidden />}
      onClose={onClose}
    >
      {detail.isPending && <LoadingState label="Abrindo o caderno…" />}
      {detail.isError && <ErrorState message={detail.error.message} onRetry={() => detail.refetch()} />}
      {detail.data && (
        <div className="grid gap-10">
          <MissionPlayer mission={detail.data.mission} exitLabel="Voltar para a escola" onExit={onClose} />
          <section aria-labelledby="fontes" className="grid gap-3 border-t pt-6">
            <h3 id="fontes" className="font-semibold">
              Fontes desta aula
            </h3>
            <SourceList sources={detail.data.sources} />
          </section>
        </div>
      )}
    </GameOverlay>
  )
}
