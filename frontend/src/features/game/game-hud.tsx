import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BookOpen, MapPin, Swords, GraduationCap, Hammer, LogOut, NotebookTabs, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useStartMission } from '@/features/missions/use-start-mission'
import { api } from '@/lib/api'
import type { Today } from '@/lib/types'
import type { Overlay } from './overlay'

const hudButton =
  'flex min-h-10 min-w-9 items-center justify-center gap-2 rounded-lg px-2 text-sm font-semibold hover:bg-white/10 sm:px-3 focus-visible:ring-2 focus-visible:ring-[#fff8e1] disabled:opacity-50'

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
        return {
          label: 'Prova final',
          icon: GraduationCap,
          run: () => next.levelId && onOpen({ type: 'exam', levelId: next.levelId }),
        }
      case 'PROJECT':
        return {
          label: 'Projeto do nível',
          icon: Hammer,
          run: () => next.levelId && onOpen({ type: 'project', levelId: next.levelId }),
        }
      default:
        return { label: 'Jornada concluída', icon: BookOpen, run: undefined }
    }
  })()

  const completed = level?.lessons.filter((l) => l.completed).length ?? 0
  return (
    <header className="relative z-10 flex h-14 items-center gap-2 border-b-[3px] border-[#edb459] bg-[#142f3b] px-2 text-[#fff7dc] shadow-lg sm:h-16 sm:gap-5 sm:px-5">
      <span className="flex shrink-0 items-center gap-2">
        <img src="/favicon.svg" className="size-8 sm:size-10" alt="" />
        <span className="hidden text-xl font-black tracking-tight sm:inline">
          Dev<span className="text-[#ffcf64]">Quest</span>
        </span>
      </span>
      <span className="hidden items-center gap-1.5 border-l border-white/20 pl-4 text-sm font-medium xl:flex">
        <MapPin className="size-4 text-[#78dacb]" aria-hidden /> {location}
      </span>
      {level && (
        <div className="grid min-w-0 gap-1.5 text-xs font-semibold tabular-nums sm:min-w-32">
          <span className="hidden whitespace-nowrap sm:block">
            Nível {level.position} · {completed}/{level.lessons.length} aulas
          </span>
          <span className="whitespace-nowrap sm:hidden">Nv. {level.position}</span>
          <div className="flex h-1.5 gap-0.5" aria-hidden>
            {level.lessons.map((l, i) => (
              <span key={i} className={'flex-1 rounded-sm ' + (l.completed ? 'bg-[#62e1b0]' : 'bg-[#41606c]')} />
            ))}
          </div>
        </div>
      )}
      <nav aria-label="Ações" className="ml-auto flex items-center gap-0.5 sm:gap-1">
        <button
          className={hudButton + ' border-b-2 border-[#c57733] bg-[#ffcf64] text-[#3c2c25] hover:!bg-[#ffe095]'}
          title={step.label}
          aria-label={step.label}
          disabled={!step.run || start.isPending}
          onClick={step.run}
        >
          <step.icon className="size-5" aria-hidden /> <span className="hidden sm:inline">{step.label}</span>
        </button>
        <button
          className={hudButton + ' bg-[#24505a]'}
          aria-label="Duelos"
          title="Duelos"
          onClick={() => onOpen({ type: 'duels' })}
        >
          <Swords className="size-5 text-[#8ff2df]" aria-hidden /> <span className="hidden sm:inline">Duelos</span>
        </button>
        <button className={hudButton} title="Boletim" aria-label="Boletim" onClick={() => onOpen({ type: 'report' })}>
          <NotebookTabs className="size-5" aria-hidden /> <span className="hidden lg:inline">Boletim</span>
        </button>
        <button
          className={hudButton}
          aria-label="Ficha do aluno"
          title="Ficha do aluno"
          onClick={() => onOpen({ type: 'profile' })}
        >
          <UserRound className="size-5" aria-hidden /> <span className="hidden lg:inline">Ficha</span>
        </button>
        <button
          className={hudButton}
          aria-label="Sair"
          title="Sair"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
        >
          <LogOut className="size-5" aria-hidden /> <span className="hidden lg:inline">Sair</span>
        </button>
      </nav>
      {start.isError && (
        <p role="alert" className="absolute top-full right-2 rounded bg-red-100 p-2 text-xs text-red-950">
          {start.error.message}
        </p>
      )}
    </header>
  )
}
