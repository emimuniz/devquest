import { useCallback, useEffect, useMemo, useState } from 'react'
import { Compass, LayoutDashboard } from 'lucide-react'
import { Link } from 'react-router'
import { GameBridge } from './game-bridge'
import { GameCanvas } from './game-canvas'
import { GameErrorBoundary } from './game-error-boundary'
import { LessonNotebook } from './lesson-notebook'
import { NpcDialog } from './npc-dialog'
import type { PlacedInteractable } from './world/map'
import { SCHOOL_LOCATION } from './world/school'

const isTouchDevice = () => window.matchMedia('(pointer: coarse)').matches

export default function GamePage() {
  const bridge = useMemo(() => new GameBridge(), [])
  const [focused, setFocused] = useState<PlacedInteractable>()
  const [talkingTo, setTalkingTo] = useState<PlacedInteractable>()
  const [lessonId, setLessonId] = useState<string>()

  useEffect(() => {
    const offFocus = bridge.focus.on(setFocused)
    const offInteract = bridge.interact.on(setTalkingTo)
    return () => {
      offFocus()
      offInteract()
    }
  }, [bridge])

  useEffect(() => {
    bridge.paused.emit(talkingTo !== undefined || lessonId !== undefined)
  }, [bridge, talkingTo, lessonId])

  const closeDialog = useCallback(() => setTalkingTo(undefined), [])
  const closeLesson = useCallback(() => setLessonId(undefined), [])
  const startLesson = useCallback((missionId: string) => {
    setTalkingTo(undefined)
    setLessonId(missionId)
  }, [])

  const hint = focused
    ? `Aperte E para ${focused.kind === 'npc' ? 'falar com' : 'ler a placa:'} ${focused.name}`
    : 'Setas ou WASD para andar'

  return (
    <div className="flex h-svh flex-col bg-[#1d3b22]">
      <header className="flex h-12 items-center gap-3 border-b border-black/30 bg-[#2b1d12] px-4 text-[#fff8e1]">
        <span className="flex items-center gap-2 font-semibold">
          <Compass className="size-5" aria-hidden /> DevQuest
        </span>
        <span className="text-sm opacity-80">· {SCHOOL_LOCATION}</span>
        <Link
          to="/"
          className="ml-auto flex items-center gap-1.5 rounded-md px-2 py-1 text-sm hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#fff8e1]"
        >
          <LayoutDashboard className="size-4" aria-hidden /> Modo painel
        </Link>
      </header>
      {isTouchDevice() && (
        <p className="bg-[#fff8e1] px-4 py-2 text-sm text-[#2b1d12]">
          O modo jogo foi pensado para teclado. No celular, o{' '}
          <Link to="/" className="font-semibold underline">
            modo painel
          </Link>{' '}
          tem o mesmo progresso.
        </p>
      )}
      <main className="relative flex-1 overflow-hidden">
        <GameErrorBoundary>
          <GameCanvas bridge={bridge} />
        </GameErrorBoundary>
        {!talkingTo && !lessonId && (
          <p
            aria-live="polite"
            className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-md bg-[#2b1d12]/85 px-3 py-1.5 text-sm text-[#fff8e1]"
          >
            {hint}
          </p>
        )}
        {talkingTo && (
          <NpcDialog key={talkingTo.id} interactable={talkingTo} onClose={closeDialog} onStartLesson={startLesson} />
        )}
        {lessonId && <LessonNotebook missionId={lessonId} onClose={closeLesson} />}
      </main>
    </div>
  )
}
