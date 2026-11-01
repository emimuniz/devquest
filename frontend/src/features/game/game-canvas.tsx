import { useEffect, useRef } from 'react'
import * as Phaser from 'phaser'
import type { GameBridge } from './game-bridge'
import { SchoolScene } from './phaser/school-scene'
import { parseMap } from './world/map'
import { SCHOOL_MARKERS, SCHOOL_ROWS } from './world/school'

export function GameCanvas({ bridge }: { bridge: GameBridge }) {
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!container.current) return
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container.current,
      pixelArt: true,
      roundPixels: true,
      backgroundColor: '#2e5d34',
      scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
      physics: { default: 'arcade' },
      scene: [new SchoolScene(parseMap(SCHOOL_ROWS, SCHOOL_MARKERS), bridge)],
    })
    return () => {
      // Destruir antes do boot não tem efeito no Phaser; nesse caso, espera ficar pronto.
      if (game.isBooted) game.destroy(true)
      else game.events.once(Phaser.Core.Events.READY, () => game.destroy(true))
    }
  }, [bridge])

  return (
    <div
      ref={container}
      className="size-full"
      role="application"
      aria-label="Pátio da Escola Técnica. Use as setas ou WASD para andar e E para interagir."
    />
  )
}
