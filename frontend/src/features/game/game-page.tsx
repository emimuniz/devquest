import { ArrowUpLeft, ArrowUpRight } from 'lucide-react'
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
    bridge.setOverlayOpen(overlayOpen)
  }, [bridge, overlayOpen])

  useEffect(() => {
    bridge.setCompanion(!club.following || !club.wins ? null : club.wins === rivals.length ? 'gold' : 'pi')
  }, [bridge, club.following, club.wins])

  const closeDialog = useCallback(() => setTalkingTo(undefined), [])
  const closeOverlay = useCallback(() => setOverlay(undefined), [])
  const open = useCallback((next: Overlay) => {
    setTalkingTo(undefined)
    setOverlay(next)
  }, [])

  const outdoors = location === WORLDS.patio.location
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
        <GameHud location={location} onOpen={open} />
      </div>
      <main className="relative flex-1 overflow-hidden">
        <GameErrorBoundary>
          <GameCanvas bridge={bridge} />
        </GameErrorBoundary>
        {!overlayOpen && (
          <>
            <nav
              aria-label="Caminhar até"
              className={
                'pointer-events-none absolute inset-x-3 top-3 flex justify-between gap-2 text-sm font-bold text-[#fff5ce] [&>button]:pointer-events-auto [&>button]:rounded-xl [&>button]:border-2 [&>button]:border-[#f1c070] [&>button]:bg-[#183843]/95 [&>button]:px-3 [&>button]:py-2 [&>button]:shadow-lg hover:[&>button]:bg-[#29635f] ' +
                (outdoors ? 'md:hidden' : '')
              }
            >
              {outdoors ? (
                <>
                  <button onClick={() => bridge.walkToDoor.emit('sala-bancos')}>
                    <ArrowUpLeft className="inline size-4" aria-hidden /> Escola
                  </button>
                  <button onClick={() => bridge.walkToDoor.emit('laboratorio')}>
                    Laboratório <ArrowUpRight className="inline size-4" aria-hidden />
                  </button>
                </>
              ) : (
                <button onClick={() => bridge.walkToDoor.emit('patio')}>← Pátio</button>
              )}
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
