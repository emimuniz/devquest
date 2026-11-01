import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BookOpen, Compass, GraduationCap, Hammer, LogOut, Map, NotebookTabs, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useStartMission } from '@/features/missions/use-start-mission'
import { api } from '@/lib/api'
import type { Today } from '@/lib/types'
import type { Overlay } from './overlay'

const hudButton =
  'flex items-center gap-1.5 rounded-md px-2 py-1 text-sm hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#fff8e1] disabled:opacity-50'

type Props = { location: string; onOpen: (overlay: Overlay) => void }

/**
 * Barra do jogo. O botão principal leva ao próximo passo do nível (aula, prova ou projeto) sem
 * precisar andar até a professora.
 */
export function GameHud({ location, onOpen }: Props) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const today = useQuery({ queryKey: ['today'], queryFn: () => api<Today>('/today') })
  const start = useStartMission((mission) => onOpen({ type: 'lesson', missionId: mission.id }))
  const logout = useMutation({
    mutationFn: () => api<void>('/auth/logout', { method: 'POST' }),
    onSettled: () => {
      queryClient.clear()
      navigate('/entrar', { replace: true })
    },
  })

  const next = today.data?.next
  const level = today.data?.level
  const step = (() => {
    switch (next?.type) {
      case 'LESSON':
        return {
          label: today.data?.mission?.state === 'IN_PROGRESS' ? 'Continuar aula' : 'Aula de hoje',
          icon: BookOpen,
          run: () => next.missionId && start.mutate(next.missionId),
        }
      case 'EXAM':
        return { label: 'Prova final', icon: GraduationCap, run: () => next.levelId && onOpen({ type: 'exam', levelId: next.levelId }) }
      case 'PROJECT':
        return { label: 'Projeto do nível', icon: Hammer, run: () => next.levelId && onOpen({ type: 'project', levelId: next.levelId }) }
      default:
        return { label: 'Jornada concluída', icon: BookOpen, run: undefined }
    }
  })()

  return (
    <header className="flex h-12 items-center gap-2 border-b border-black/30 bg-[#2b1d12] px-3 text-[#fff8e1] sm:gap-3 sm:px-4">
      <span className="flex items-center gap-2 font-semibold">
        <Compass className="size-5" aria-hidden /> <span className="hidden sm:inline">DevQuest</span>
      </span>
      <span className="truncate text-sm opacity-80">{location}</span>
      {level && (
        <span className="hidden items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-xs md:flex">
          <Map className="size-3.5" aria-hidden />
          Nível {level.position} · {level.lessons.filter((l) => l.completed).length}/{level.lessons.length} aulas
        </span>
      )}
      <nav aria-label="Ações" className="ml-auto flex items-center gap-1">
        <button
          className={`${hudButton} bg-white/10`}
          aria-label={step.label}
          disabled={!step.run || start.isPending}
          onClick={step.run}
        >
          <step.icon className="size-4" aria-hidden /> <span className="hidden sm:inline">{step.label}</span>
        </button>
        <button className={hudButton} aria-label="Boletim" onClick={() => onOpen({ type: 'report' })}>
          <NotebookTabs className="size-4" aria-hidden /> <span className="hidden lg:inline">Boletim</span>
        </button>
        <button className={hudButton} aria-label="Ficha do aluno" onClick={() => onOpen({ type: 'profile' })}>
          <UserRound className="size-4" aria-hidden /> <span className="hidden lg:inline">Ficha</span>
        </button>
        <button className={hudButton} aria-label="Sair" onClick={() => logout.mutate()} disabled={logout.isPending}>
          <LogOut className="size-4" aria-hidden /> <span className="hidden lg:inline">Sair</span>
        </button>
      </nav>
    </header>
  )
}
