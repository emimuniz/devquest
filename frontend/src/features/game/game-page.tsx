import { useCallback, useEffect, useMemo, useState } from 'react'
import { GameBridge } from './game-bridge'
import { GameCanvas } from './game-canvas'
import { GameErrorBoundary } from './game-error-boundary'
import { GameHud } from './game-hud'
import { LessonNotebook } from './lesson-notebook'
import { NpcDialog } from './npc-dialog'
import { ProfileSheet } from './profile-sheet'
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
  const [lessonId, setLessonId] = useState<string>()
  const [profileOpen, setProfileOpen] = useState(false)
  const [location, setLocation] = useState(WORLDS[START_WORLD].location)
  const overlayOpen = talkingTo !== undefined || lessonId !== undefined || profileOpen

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
  const closeLesson = useCallback(() => setLessonId(undefined), [])
  const closeProfile = useCallback(() => setProfileOpen(false), [])
  const openLesson = useCallback((missionId: string) => {
    setTalkingTo(undefined)
    setProfileOpen(false)
    setLessonId(missionId)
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
      <GameHud location={location} onOpenLesson={openLesson} onOpenProfile={() => setProfileOpen(true)} />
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
        {talkingTo && (
          <NpcDialog key={talkingTo.id} interactable={talkingTo} onClose={closeDialog} onStartLesson={openLesson} />
        )}
        {lessonId && <LessonNotebook missionId={lessonId} onClose={closeLesson} />}
        {profileOpen && <ProfileSheet onClose={closeProfile} />}
      </main>
    </div>
  )
}
