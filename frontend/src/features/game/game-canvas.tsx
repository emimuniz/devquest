import { useEffect, useRef } from 'react'
import * as Phaser from 'phaser'
import type { GameBridge } from './game-bridge'
import { WorldScene } from './phaser/world-scene'
import { START_WORLD, WORLDS } from './world/worlds'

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
      // A primeira cena da lista é a que começa; as outras são abertas pelas portas.
      scene: [WORLDS[START_WORLD], ...Object.values(WORLDS).filter((w) => w.id !== START_WORLD)].map(
        (world) => new WorldScene(world, bridge),
      ),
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
      aria-label="Escola Técnica. Use as setas ou WASD para andar e E para interagir."
    />
  )
}
