import { useEffect, useRef } from 'react'
import * as Phaser from 'phaser'
import type { GameBridge } from './game-bridge'
import { WorldScene } from './phaser/world-scene'
import { START_WORLD, WORLDS } from './world/worlds'

export function GameCanvas({ bridge }: { bridge: GameBridge }) {
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const parent = container.current
    if (!parent) return
    // No StrictMode a montagem de verificação termina antes do primeiro quadro.
    // Evita dois canvases e coordenadas de toque deslocadas pela altura do primeiro.
    let game: Phaser.Game | undefined
    const boot = requestAnimationFrame(() => {
      game = new Phaser.Game({
        type: Phaser.CANVAS,
        parent,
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
    })
    return () => {
      cancelAnimationFrame(boot)
      game?.destroy(true)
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
