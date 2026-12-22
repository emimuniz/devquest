import { useClub, rivals } from './use-club'
import { DuelOverlay } from './duel-overlay'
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
  const club = useClub()
  const touch = useMemo(() => isTouchDevice(), [])
  const [focused, setFocused] = useState<PlacedInteractable>()
  const [talkingTo, setTalkingTo] = useState<PlacedInteractable>()
  const [overlay, setOverlay] = useState<Overlay>()
  const [worldId, setLocation] = useState<keyof typeof WORLDS>(START_WORLD)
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
    bridge.setOverlayOpen(overlayOpen)
  }, [bridge, overlayOpen])

  useEffect(() => {
    bridge.setClub(club.victories, club.following, rivals.length)
  }, [bridge, club.following, club.victories])

  const closeDialog = useCallback(() => setTalkingTo(undefined), [])
  const closeOverlay = useCallback(() => setOverlay(undefined), [])
  const open = useCallback((next: Overlay) => {
    setTalkingTo(undefined)
    setOverlay(next)
  }, [])

  const world = WORLDS[worldId]
  const outdoors = !!world.buildings
  const doors = Object.values(world.markers).filter((m) => m.type === 'portal')
  const action = touch ? 'toque no balão' : 'aperte E'
  const verb = { npc: 'falar com', sign: 'ler a placa:', door: 'entrar em' }
  const hint = focused
    ? `Para ${verb[focused.kind]} ${focused.name}, ${action}`
    : !outdoors
      ? 'Fale com alguém ou saia pela porta ao sul'
      : touch
        ? 'Toque para andar ou conversar'
        : 'Clique para andar ou conversar  ·  WASD ou setas para andar  ·  E para interagir'

  return (
    <div className="flex h-svh flex-col bg-[#1d3b22]">
      <div inert={overlayOpen}>
        <GameHud location={world.location} onOpen={open} />
      </div>
      <main className="relative flex-1 overflow-hidden">
        <GameErrorBoundary>
          <GameCanvas bridge={bridge} />
        </GameErrorBoundary>
        {!overlayOpen && (
          <>
            <nav
              aria-label="Caminhar até"
              className="pointer-events-none absolute inset-x-2 top-2 flex flex-wrap justify-center gap-1 sm:top-3 sm:gap-2 lg:right-auto lg:left-4 lg:flex-col"
            >
              {doors.map((door) => (
                <button
                  key={door.to}
                  onClick={() => bridge.walkToDoor.emit(door.to)}
                  className="pointer-events-auto rounded-xl border-2 border-[#f1c070] bg-[#183843]/95 px-2 py-2 text-xs font-bold text-[#fff5ce] shadow-md hover:bg-[#29635f] sm:px-4 sm:text-sm"
                >
                  {door.to === 'vila' && outdoors
                    ? '↓ Vila do Sul'
                    : door.to === 'patio' || door.to === 'vila'
                      ? '← ' + door.label
                      : door.label}
                </button>
              ))}
            </nav>
            <p
              aria-live="polite"
              className="pointer-events-none absolute bottom-3 left-1/2 w-max max-w-[90%] -translate-x-1/2 rounded-xl border border-[#ffdd9580] bg-[#132e39]/95 px-4 py-2 text-center text-xs font-medium text-[#fff8e1] shadow-md sm:text-sm"
            >
              {hint}
            </p>
            {touch && <TouchControls bridge={bridge} />}
          </>
        )}
        {talkingTo && <NpcDialog key={talkingTo.id} interactable={talkingTo} onClose={closeDialog} onOpen={open} />}
        {overlay?.type === 'duels' && <DuelOverlay club={club} initial={overlay.id} onClose={closeOverlay} />}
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
