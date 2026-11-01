import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BookOpen, Compass, LogOut, Map, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useStartMission } from '@/features/missions/use-start-mission'
import { api } from '@/lib/api'
import type { Today } from '@/lib/types'

const hudButton =
  'flex items-center gap-1.5 rounded-md px-2 py-1 text-sm hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#fff8e1] disabled:opacity-50'

type Props = {
  location: string
  onOpenLesson: (missionId: string) => void
  onOpenProfile: () => void
}

/**
 * Barra do jogo. "Aula de hoje" é um atalho para quem não quer (ou não consegue) andar até a
 * professora: abre o mesmo caderno.
 */
export function GameHud({ location, onOpenLesson, onOpenProfile }: Props) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const today = useQuery({ queryKey: ['today'], queryFn: () => api<Today>('/today') })
  const start = useStartMission((mission) => onOpenLesson(mission.id))
  const logout = useMutation({
    mutationFn: () => api<void>('/auth/logout', { method: 'POST' }),
    onSettled: () => {
      queryClient.clear()
      navigate('/entrar', { replace: true })
    },
  })

  const mission = today.data?.mission
  const track = today.data?.progress.currentTrack
  const lessonLabel = mission?.state === 'IN_PROGRESS' ? 'Continuar aula' : 'Aula de hoje'

  return (
    <header className="flex h-12 items-center gap-2 border-b border-black/30 bg-[#2b1d12] px-3 text-[#fff8e1] sm:gap-3 sm:px-4">
      <span className="flex items-center gap-2 font-semibold">
        <Compass className="size-5" aria-hidden /> <span className="hidden sm:inline">DevQuest</span>
      </span>
      <span className="truncate text-sm opacity-80">{location}</span>
      {track && (
        <span className="hidden items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-xs md:flex">
          <Map className="size-3.5" aria-hidden />
          {track.title}: {track.completedMissions} de {track.totalMissions} aulas
        </span>
      )}
      <nav aria-label="Ações" className="ml-auto flex items-center gap-1">
        <button
          className={hudButton}
          aria-label={mission ? lessonLabel : 'Nenhuma aula pendente'}
          title={mission ? mission.title : 'Você concluiu todas as aulas disponíveis'}
          disabled={!mission || start.isPending}
          onClick={() => mission && start.mutate(mission.id)}
        >
          <BookOpen className="size-4" aria-hidden /> <span className="hidden sm:inline">{lessonLabel}</span>
        </button>
        <button className={hudButton} aria-label="Ficha do aluno" onClick={onOpenProfile}>
          <UserRound className="size-4" aria-hidden /> <span className="hidden sm:inline">Ficha</span>
        </button>
        <button className={hudButton} aria-label="Sair" onClick={() => logout.mutate()} disabled={logout.isPending}>
          <LogOut className="size-4" aria-hidden /> <span className="hidden sm:inline">Sair</span>
        </button>
      </nav>
    </header>
  )
}
