import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, X } from 'lucide-react'
import { ErrorState, LoadingState } from '@/components/query-state'
import { MissionPlayer } from '@/features/missions/player/mission-player'
import { api } from '@/lib/api'
import type { MissionDetail } from '@/lib/types'

/**
 * A aula dentro do jogo: o mesmo player do modo painel, aberto como um caderno sobre a escola.
 */
export function LessonNotebook({ missionId, onClose }: { missionId: string; onClose: () => void }) {
  const detail = useQuery({
    queryKey: ['mission', missionId],
    queryFn: () => api<MissionDetail>(`/missions/${missionId}`),
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="caderno-titulo"
      className="absolute inset-2 flex flex-col overflow-hidden rounded-xl border-4 border-[#5a361e] bg-background text-foreground shadow-2xl sm:inset-6"
    >
      <header className="flex items-center gap-2 border-b bg-[#2b1d12] px-4 py-2 text-[#fff8e1]">
        <BookOpen className="size-4" aria-hidden />
        <h2 id="caderno-titulo" className="truncate text-sm font-semibold">
          Caderno · {detail.data?.mission.title ?? 'Aula'}
        </h2>
        <button
          onClick={onClose}
          className="ml-auto flex items-center gap-1 rounded-md px-2 py-1 text-sm hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#fff8e1]"
        >
          <X className="size-4" aria-hidden /> Voltar para a escola
        </button>
      </header>
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-6">
          {detail.isPending && <LoadingState label="Abrindo o caderno…" />}
          {detail.isError && <ErrorState message={detail.error.message} onRetry={() => detail.refetch()} />}
          {detail.data && <MissionPlayer mission={detail.data.mission} exitLabel="Voltar para a escola" onExit={onClose} />}
        </div>
      </div>
    </div>
  )
}
