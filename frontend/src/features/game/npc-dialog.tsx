import { hasWorkshop } from './workshop-lessons'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { MissionMeta } from '@/features/missions/mission-meta'
import { useStartMission } from '@/features/missions/use-start-mission'
import { api } from '@/lib/api'
import type { Today } from '@/lib/types'
import { createPortraitDataUrl } from './phaser/characters'
import type { Overlay } from './overlay'
import type { Interactable } from './world/map'

const buttonClass =
  'rounded-md border-2 border-[#5a361e] px-3 py-1.5 text-sm font-semibold outline-none focus-visible:ring-3 focus-visible:ring-[#2f6f73] disabled:opacity-60'
const primaryButton = `${buttonClass} bg-[#2f6f73] text-white hover:bg-[#25595c]`
const secondaryButton = `${buttonClass} bg-[#fff8e1] text-[#2b1d12] hover:bg-[#f3e7c6]`

/**
 * Caixa de diálogo do jogo. Fica fora do canvas para ser acessível: foco gerenciado,
 * Esc fecha, botões funcionam por teclado.
 */
type Props = {
  interactable: Interactable
  onClose: () => void
  /** Abre a aula, a prova ou o projeto indicados pela professora. */
  onOpen: (overlay: Overlay) => void
}

export function NpcDialog({ interactable, onClose, onOpen }: Props) {
  const [line, setLine] = useState(0)
  const primary = useRef<HTMLButtonElement>(null)
  const atEnd = line >= interactable.lines.length - 1
  const offersLesson = atEnd && interactable.action === 'today-mission'
  const portrait = useMemo(() => interactable.look && createPortraitDataUrl(interactable.look), [interactable.look])

  useEffect(() => {
    primary.current?.focus()
  }, [line])

  // No window, e não no diálogo: Esc fecha mesmo que o foco tenha ficado fora dele.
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
      aria-labelledby="npc-name"
      className="absolute inset-x-4 bottom-4 max-h-[95%] overflow-y-auto mx-auto grid max-w-xl gap-3 rounded-xl border-4 border-[#5a361e] bg-[#fff8e1] p-4 text-[#2b1d12] shadow-xl"
    >
      <div className="flex items-start gap-3">
        {portrait && (
          <img
            src={portrait}
            alt=""
            className="size-16 shrink-0 rounded-lg border-2 border-[#5a361e] bg-[#f3e2bd] object-contain p-1 [image-rendering:pixelated]"
          />
        )}
        <div className="grid gap-1">
          <h2 id="npc-name" className="w-fit rounded bg-[#5a361e] px-2 py-0.5 text-sm font-bold text-[#fff8e1]">
            {interactable.name}
          </h2>
          <p aria-live="polite">{interactable.lines[line]}</p>
        </div>
      </div>
      {offersLesson ? (
        <NextStepOffer primary={primary} onClose={onClose} onOpen={onOpen} />
      ) : (
        <div className="flex justify-end gap-2">
          {atEnd && interactable.duel ? (
            <>
              <button className={secondaryButton} onClick={onClose}>
                Agora não
              </button>
              <button
                ref={primary}
                className={primaryButton}
                onClick={() => onOpen({ type: 'duels', id: interactable.duel })}
              >
                {hasWorkshop(interactable.duel) ? 'Abrir oficina' : 'Aceitar duelo'}
              </button>
            </>
          ) : atEnd ? (
            <button ref={primary} className={primaryButton} onClick={onClose}>
              Fechar
            </button>
          ) : (
            <>
              <button className={secondaryButton} onClick={onClose}>
                Sair
              </button>
              <button ref={primary} className={primaryButton} onClick={() => setLine(line + 1)}>
                Continuar
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

/** A professora indica o próximo passo do nível: aula, prova final ou projeto. */
function NextStepOffer({
  primary,
  onClose,
  onOpen,
}: {
  primary: React.RefObject<HTMLButtonElement | null>
  onClose: () => void
  onOpen: (overlay: Overlay) => void
}) {
  const today = useQuery({ queryKey: ['today'], queryFn: () => api<Today>('/today') })
  const start = useStartMission((mission) => onOpen({ type: 'lesson', missionId: mission.id }))

  useEffect(() => {
    primary.current?.focus()
  }, [today.status, primary])

  if (today.isPending) return <p role="status">Procurando o seu próximo passo…</p>

  const next = today.data?.next
  if (today.isError || !next || next.type === 'DONE') {
    return (
      <>
        <p>
          {today.isError
            ? `Não consegui ver seu próximo passo agora: ${today.error.message}`
            : 'Você concluiu todas as aulas disponíveis por enquanto. Novas aulas chegam em breve!'}
        </p>
        <div className="flex justify-end">
          <button ref={primary} className={primaryButton} onClick={onClose}>
            Fechar
          </button>
        </div>
      </>
    )
  }

  if (next.type !== 'LESSON' && next.levelId) {
    const levelId = next.levelId
    const exam = next.type === 'EXAM'
    return (
      <div className="grid gap-3 rounded-lg border-2 border-dashed border-[#c4a97f] p-3">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#7b5a3a]">
          {exam ? 'Prova final' : 'Projeto do nível'} · Nível {today.data.level?.position}
        </p>
        <p>
          {exam
            ? 'Você concluiu todas as aulas do nível! Agora é a prova final: nota mínima 7, e dá para refazer.'
            : 'Aprovado na prova! Falta o projeto do nível para liberar o próximo.'}
        </p>
        <div className="flex justify-end gap-2">
          <button className={secondaryButton} onClick={onClose}>
            Agora não
          </button>
          <button
            ref={primary}
            className={primaryButton}
            onClick={() => onOpen(exam ? { type: 'exam', levelId } : { type: 'project', levelId })}
          >
            {exam ? 'Fazer a prova' : 'Ver o projeto'}
          </button>
        </div>
      </div>
    )
  }

  const mission = today.data.mission
  if (!mission) return null
  const inProgress = mission.state === 'IN_PROGRESS'
  return (
    <div className="grid gap-3 rounded-lg border-2 border-dashed border-[#c4a97f] p-3">
      <p className="text-sm font-semibold uppercase tracking-wide text-[#7b5a3a]">
        {inProgress ? 'Aula em andamento' : 'Aula de hoje'} · Nível {today.data.level?.position}
      </p>
      <h3 className="text-lg font-bold">{mission.title}</h3>
      <p className="text-sm">{mission.objective}</p>
      <div className="[&_*]:text-[#5a4632]">
        <MissionMeta mission={mission} />
      </div>
      {start.isError && (
        <p role="alert" className="text-sm text-[#a12d1f]">
          {start.error.message}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <button className={secondaryButton} onClick={onClose}>
          Agora não
        </button>
        <button
          ref={primary}
          className={primaryButton}
          onClick={() => start.mutate(mission.id)}
          disabled={start.isPending}
        >
          {inProgress ? 'Continuar aula' : 'Começar aula'}
        </button>
      </div>
    </div>
  )
}
