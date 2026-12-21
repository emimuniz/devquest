import type { PointerEvent } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, MessageCircle } from 'lucide-react'
import type { GameBridge } from './game-bridge'

const padButton =
  'flex size-12 items-center justify-center rounded-lg bg-[#142f3b]/75 border border-[#ffdfa1]/60 text-[#fff8e1] active:bg-[#2b1d12] select-none'

/** Direcional e botão de ação para telas de toque. */
export function TouchControls({ bridge }: { bridge: GameBridge }) {
  function hold(x: number, y: number) {
    const set = (event: PointerEvent, nx: number, ny: number) => {
      event.preventDefault()
      bridge.stick.x = nx
      bridge.stick.y = ny
    }
    return {
      onPointerDown: (event: PointerEvent) => set(event, x, y),
      onPointerUp: (event: PointerEvent) => set(event, 0, 0),
      onPointerLeave: (event: PointerEvent) => set(event, 0, 0),
      onPointerCancel: (event: PointerEvent) => set(event, 0, 0),
    }
  }

  return (
    <div className="pointer-events-none absolute inset-x-4 bottom-14 flex items-end justify-between [touch-action:none]">
      <div className="pointer-events-auto grid grid-cols-3 gap-1">
        <span />
        <button aria-label="Andar para cima" className={padButton} {...hold(0, -1)}>
          <ArrowUp aria-hidden />
        </button>
        <span />
        <button aria-label="Andar para a esquerda" className={padButton} {...hold(-1, 0)}>
          <ArrowLeft aria-hidden />
        </button>
        <span />
        <button aria-label="Andar para a direita" className={padButton} {...hold(1, 0)}>
          <ArrowRight aria-hidden />
        </button>
        <span />
        <button aria-label="Andar para baixo" className={padButton} {...hold(0, 1)}>
          <ArrowDown aria-hidden />
        </button>
        <span />
      </div>
      <button
        aria-label="Interagir"
        className="pointer-events-auto flex size-16 items-center justify-center rounded-full bg-[#176e73] border-2 border-[#ffcf64] text-white shadow-lg active:bg-[#25595c]"
        onClick={() => bridge.action.emit()}
      >
        <MessageCircle aria-hidden />
      </button>
    </div>
  )
}
