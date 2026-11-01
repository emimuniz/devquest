import type { PlacedInteractable } from './world/map'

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
 * alcance e quando o jogador interage; o React pausa o jogo enquanto um diálogo está aberto.
 */
export class GameBridge {
  readonly focus = new Channel<PlacedInteractable | undefined>()
  readonly interact = new Channel<PlacedInteractable>()
  readonly paused = new Channel<boolean>()
}
