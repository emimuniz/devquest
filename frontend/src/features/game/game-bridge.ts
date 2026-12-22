import type { DuelId } from './duels'
import type { PlacedInteractable, WorldId } from './world/map'

type Listener<T> = (value: T) => void

class Channel<T> {
  private listeners = new Set<Listener<T>>()

  on(listener: Listener<T>) {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  emit(value: T) {
    this.listeners.forEach((listener) => listener(value))
  }
}

/**
 * Comunicação entre a cena do Phaser e a interface em React. O jogo avisa o que está ao
 * alcance e quando o jogador interage; o React pausa o jogo enquanto um diálogo está aberto e
 * repassa os controles de toque.
 */
export class GameBridge {
  readonly focus = new Channel<PlacedInteractable | undefined>()
  readonly interact = new Channel<PlacedInteractable>()
  readonly paused = new Channel<boolean>()
  /** Identificador do mapa ativo. */
  readonly location = new Channel<WorldId>()
  /** Botão de ação dos controles de toque (equivale a apertar E). */
  readonly action = new Channel<void>()
  readonly walkToDoor = new Channel<WorldId>()
  overlayOpen = false
  readonly scoresChanged = new Channel<void>()
  victories = new Set<DuelId>()
  starTrail = false
  companion: 'pi' | 'gold' | null = null
  setOverlayOpen(open: boolean) {
    this.overlayOpen = open
    this.paused.emit(open)
  }

  setClub(victories: DuelId[], following: boolean, rivalCount: number) {
    this.victories = new Set(victories)
    this.starTrail = victories.length === rivalCount
    this.companion = !following || !victories.length ? null : victories.length >= 5 ? 'gold' : 'pi'
    this.scoresChanged.emit()
  }

  /** Direção do direcional de toque, de -1 a 1 em cada eixo; lida a cada quadro pela cena. */
  readonly stick = { x: 0, y: 0 }
}
