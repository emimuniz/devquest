import { useCallback, useEffect, useMemo, useState } from 'react'
import { GameBridge } from './game-bridge'
import { GameCanvas } from './game-canvas'
import { GameErrorBoundary } from './game-error-boundary'
import { GameHud } from './game-hud'
import { ExamOverlay } from './exam-overlay'
import { LessonNotebook } from './lesson-notebook'
import { NpcDialog } from './npc-dialog'
import type { Overlay } from './overlay'
import { ProfileSheet } from './profile-sheet'
import { ProjectOverlay } from './project-overlay'
import { ReportOverlay } from './report-overlay'
import { TouchControls } from './touch-controls'
import type { PlacedInteractable } from './world/map'
import { WORLDS, START_WORLD } from './world/worlds'

const isTouchDevice = () => window.matchMedia('(pointer: coarse)').matches

/** A escola é a plataforma: aulas, ficha do aluno e progresso ficam dentro dela. */
export default function GamePage() {
  const bridge = useMemo(() => new GameBridge(), [])
  const touch = useMemo(() => isTouchDevice(), [])
  const [focused, setFocused] = useState<PlacedInteractable>()
  const [talkingTo, setTalkingTo] = useState<PlacedInteractable>()
  const [overlay, setOverlay] = useState<Overlay>()
  const [location, setLocation] = useState(WORLDS[START_WORLD].location)
  const overlayOpen = talkingTo !== undefined || overlay !== undefined

  useEffect(() => {
    const offFocus = bridge.focus.on(setFocused)
    const offInteract = bridge.interact.on(setTalkingTo)
    const offLocation = bridge.location.on(setLocation)
    return () => {
      offFocus()
      offInteract()
      offLocation()
    }
  }, [bridge])

  useEffect(() => {
    bridge.paused.emit(overlayOpen)
  }, [bridge, overlayOpen])

  const closeDialog = useCallback(() => setTalkingTo(undefined), [])
  const closeOverlay = useCallback(() => setOverlay(undefined), [])
  const open = useCallback((next: Overlay) => {
    setTalkingTo(undefined)
    setOverlay(next)
  }, [])

  const action = touch ? 'toque no balão' : 'aperte E'
  const verb = { npc: 'falar com', sign: 'ler a placa:', door: 'entrar em' }
  const hint = focused
    ? `Para ${verb[focused.kind]} ${focused.name}, ${action}`
    : touch
      ? 'Use o direcional para andar'
      : 'Setas ou WASD para andar'

  return (
    <div className="flex h-svh flex-col bg-[#1d3b22]">
      <GameHud location={location} onOpen={open} />
      <main className="relative flex-1 overflow-hidden">
        <GameErrorBoundary>
          <GameCanvas bridge={bridge} />
        </GameErrorBoundary>
        {!overlayOpen && (
          <>
            <p
              aria-live="polite"
              className="pointer-events-none absolute bottom-4 left-1/2 max-w-[90%] -translate-x-1/2 rounded-md bg-[#2b1d12]/85 px-3 py-1.5 text-center text-sm text-[#fff8e1]"
            >
              {hint}
            </p>
            {touch && <TouchControls bridge={bridge} />}
          </>
        )}
        {talkingTo && <NpcDialog key={talkingTo.id} interactable={talkingTo} onClose={closeDialog} onOpen={open} />}
        {overlay?.type === 'lesson' && <LessonNotebook missionId={overlay.missionId} onClose={closeOverlay} />}
        {overlay?.type === 'exam' && (
          <ExamOverlay
            levelId={overlay.levelId}
            onClose={closeOverlay}
            onOpenProject={() => open({ type: 'project', levelId: overlay.levelId })}
          />
        )}
        {overlay?.type === 'project' && <ProjectOverlay levelId={overlay.levelId} onClose={closeOverlay} />}
        {overlay?.type === 'report' && <ReportOverlay onClose={closeOverlay} />}
        {overlay?.type === 'profile' && <ProfileSheet onClose={closeOverlay} />}
      </main>
    </div>
  )
}
