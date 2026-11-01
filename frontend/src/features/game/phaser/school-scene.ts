import * as Phaser from 'phaser'
import type { GameBridge } from '../game-bridge'
import { findNearby, SOLID_TILES, type CharacterLook, type PlacedInteractable, type WorldMap } from '../world/map'
import { createCharacterCanvas, createTilesetCanvas, TILE_SIZE } from './textures'

const PLAYER_LOOK: CharacterLook = { hair: '#2c1b10', shirt: '#e67e22', pants: '#2c3e50', skin: '#d8a47f' }
const SPEED = 80
/** Telas estreitas (celular) usam zoom menor para mostrar mais do mapa. */
const zoomFor = (width: number) => (width < 640 ? 2 : 3)

type MovementKeys = Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>

export class SchoolScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private keys!: MovementKeys
  private prompt!: Phaser.GameObjects.Text
  private focused: PlacedInteractable | undefined
  private isPaused = false
  private readonly world: WorldMap
  private readonly bridge: GameBridge

  constructor(world: WorldMap, bridge: GameBridge) {
    super('school')
    this.world = world
    this.bridge = bridge
  }

  create() {
    this.registerTextures()

    const map = this.make.tilemap({ data: this.world.tiles, tileWidth: TILE_SIZE, tileHeight: TILE_SIZE })
    const tileset = map.addTilesetImage('tiles')
    const layer = tileset && map.createLayer(0, tileset, 0, 0)
    if (!layer) throw new Error('Falha ao montar o mapa')
    layer.setCollision([...SOLID_TILES])

    const npcs = this.physics.add.staticGroup()
    for (const item of this.world.interactables) {
      if (item.kind === 'npc') {
        npcs.create(...center(item), `npc-${item.id}`, 0)
      }
    }

    this.player = this.physics.add.sprite(...center(this.world.spawn), 'player', 0)
    this.player.setSize(10, 6).setOffset(3, 10).setCollideWorldBounds(true)
    this.physics.add.collider(this.player, layer)
    this.physics.add.collider(this.player, npcs)

    const width = this.world.width * TILE_SIZE
    const height = this.world.height * TILE_SIZE
    this.physics.world.setBounds(0, 0, width, height)
    this.cameras.main.setBounds(0, 0, width, height).setZoom(zoomFor(this.scale.width)).startFollow(this.player, true)
    this.cameras.main.setRoundPixels(true)

    this.prompt = this.add
      .text(0, 0, 'E', { fontFamily: 'monospace', fontSize: '8px', color: '#1b1b1b', backgroundColor: '#fff8e1' })
      .setPadding(2, 0, 2, 0)
      .setOrigin(0.5, 1)
      .setDepth(10)
      .setVisible(false)

    const keyboard = this.input.keyboard
    if (!keyboard) throw new Error('Teclado indisponível')
    this.cursors = keyboard.createCursorKeys()
    this.keys = keyboard.addKeys('W,A,S,D') as MovementKeys

    this.anims.create({
      key: 'player-walk',
      frames: [
        { key: 'player', frame: 0 },
        { key: 'player', frame: 1 },
      ],
      frameRate: 6,
      repeat: -1,
    })

    // Por evento, e não por verificação a cada quadro, para um toque rápido não se perder. No keyup,
    // para que a mesma tecla não acione também o botão que recebe o foco no diálogo.
    keyboard.on('keyup-E', () => this.interact())
    keyboard.on('keyup-SPACE', () => this.interact())

    if (import.meta.env.DEV) {
      // Gancho para testes automatizados de ponta a ponta (não existe no build de produção).
      window.__devquestPlayerTile = () => ({ x: this.player.x / TILE_SIZE - 0.5, y: this.player.y / TILE_SIZE - 0.5 })
    }

    // A cena pode acabar parando (SHUTDOWN) ou com o jogo inteiro destruído (DESTROY), por exemplo
    // quando o React desmonta o componente.
    const subscriptions = [
      this.bridge.paused.on((paused) => this.setPaused(paused)),
      this.bridge.action.on(() => this.interact()),
    ]
    const unsubscribe = () => subscriptions.forEach((off) => off())
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, unsubscribe)
    this.events.once(Phaser.Scenes.Events.DESTROY, unsubscribe)
  }

  update() {
    if (this.isPaused) return

    const left = this.cursors.left.isDown || this.keys.A.isDown
    const right = this.cursors.right.isDown || this.keys.D.isDown
    const up = this.cursors.up.isDown || this.keys.W.isDown
    const down = this.cursors.down.isDown || this.keys.S.isDown
    const { stick } = this.bridge
    const direction = new Phaser.Math.Vector2(
      Number(right) - Number(left) || stick.x,
      Number(down) - Number(up) || stick.y,
    )
    direction.normalize().scale(SPEED)
    this.player.setVelocity(direction.x, direction.y)

    if (direction.lengthSq() > 0) {
      this.player.anims.play('player-walk', true)
      if (direction.x !== 0) this.player.setFlipX(direction.x < 0)
    } else {
      this.player.anims.stop()
      this.player.setFrame(0)
    }

    const nearby = findNearby(this.world, {
      x: this.player.x / TILE_SIZE - 0.5,
      y: this.player.y / TILE_SIZE - 0.5,
    })
    if (nearby !== this.focused) {
      this.focused = nearby
      this.bridge.focus.emit(nearby)
    }
    if (nearby) {
      const [x, y] = center(nearby)
      this.prompt.setPosition(x, y - TILE_SIZE / 2 - 1).setVisible(true)
    } else {
      this.prompt.setVisible(false)
    }
  }

  private interact() {
    if (!this.isPaused && this.focused) {
      this.bridge.interact.emit(this.focused)
    }
  }

  /**
   * Com um diálogo aberto, o jogo para e devolve as teclas (Espaço, Enter, setas) à página,
   * para que os botões do diálogo funcionem pelo teclado.
   */
  private setPaused(paused: boolean) {
    this.isPaused = paused
    const keyboard = this.input.keyboard
    if (!keyboard) return
    if (paused) {
      this.player.setVelocity(0, 0)
      this.player.anims.stop()
      keyboard.disableGlobalCapture()
      keyboard.resetKeys()
    } else {
      keyboard.enableGlobalCapture()
    }
  }

  private registerTextures() {
    if (!this.textures.exists('tiles')) {
      this.textures.addCanvas('tiles', createTilesetCanvas())
    }
    const characters: [string, CharacterLook][] = [['player', PLAYER_LOOK]]
    for (const item of this.world.interactables) {
      if (item.look) characters.push([`npc-${item.id}`, item.look])
    }
    for (const [key, look] of characters) {
      if (this.textures.exists(key)) continue
      const texture = this.textures.addCanvas(key, createCharacterCanvas(look))
      texture?.add(0, 0, 0, 0, TILE_SIZE, TILE_SIZE)
      texture?.add(1, 0, TILE_SIZE, 0, TILE_SIZE, TILE_SIZE)
    }
  }
}

declare global {
  interface Window {
    __devquestPlayerTile?: () => { x: number; y: number }
  }
}

function center(point: { x: number; y: number }): [number, number] {
  return [point.x * TILE_SIZE + TILE_SIZE / 2, point.y * TILE_SIZE + TILE_SIZE / 2]
}
