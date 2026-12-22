import { animateRiver } from './village'
import { decorateRoom } from './room'
import { createBuildingCanvas } from './facade'
import { lawn } from './garden'
import * as Phaser from 'phaser'
import type { GameBridge } from '../game-bridge'
import {
  findNearby,
  isWalkable,
  parseWorld,
  routeTo,
  type Point,
  portalEntered,
  portalNearby,
  SOLID_TILES,
  TILE,
  type CharacterLook,
  type PlacedInteractable,
  type Portal,
  type TileId,
  type WorldDefinition,
  type WorldMap,
} from '../world/map'
import { CHARACTER_FRAMES, CHARACTER_HEIGHT, CHARACTER_WIDTH, createCharacterCanvas } from './characters'
import { createGroundTileset, createPropArt, GROUND, TILE_SIZE, variant } from './textures'

function labelHeight(look?: CharacterLook) {
  return look === 'bit' || look === 'ada' ? CHARACTER_HEIGHT - 6 : CHARACTER_HEIGHT + 3
}

const SPEED = 75
/** Objetos e personagens ficam acima do chão e das sombras, ordenados pela base (y). */
const DEPTH_BASE = 1000

type Facing = 'down' | 'up' | 'left' | 'right'
type MovementKeys = Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>

/**
 * Um lugar do mundo (pátio, sala...). As portas levam a outras cenas com uma transição suave.
 */
export class WorldScene extends Phaser.Scene {
  private readonly world: WorldMap
  private readonly bridge: GameBridge
  private player!: Phaser.Physics.Arcade.Sprite
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  private nextSpark = 0
  private companion!: Phaser.GameObjects.Image
  private playerShadow!: Phaser.GameObjects.Image
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private keys!: MovementKeys
  private prompt!: Phaser.GameObjects.Text
  private focused: PlacedInteractable | undefined
  private route: Point[] = []
  private destination?: PlacedInteractable
  private readonly touch = window.matchMedia('(pointer: coarse)').matches
  private readonly trees: Phaser.GameObjects.Image[] = []
  private cursor!: Phaser.GameObjects.Graphics
  private facing: Facing = 'down'
  private isPaused = false
  private leaving = false
  /**
   * Portas só funcionam depois que o jogador se afasta delas uma vez desde que chegou; sem isso,
   * quem chega por uma porta e nasce ao lado dela seria mandado de volta na hora.
   */
  private doorsArmed = false
  private spawnId: string
  /** Portas aparecem para a interface como interagíveis ("aperte E para entrar"). */
  private readonly doors = new Map<Portal, PlacedInteractable>()
  private readonly defaultSpawn: string

  constructor(definition: WorldDefinition, bridge: GameBridge) {
    super({ key: definition.id })
    this.world = parseWorld(definition)
    this.defaultSpawn = definition.defaultSpawn
    this.spawnId = definition.defaultSpawn
    for (const portal of this.world.portals) {
      this.doors.set(portal, {
        id: `porta-${portal.x}-${portal.y}`,
        kind: 'door',
        name: portal.label,
        lines: [],
        x: portal.x,
        y: portal.y,
      })
    }
    this.bridge = bridge
  }

  init(data: { spawn?: string }) {
    this.spawnId = data?.spawn ?? this.defaultSpawn
    this.nextSpark = 0
    this.trees.length = 0
    this.route = []
    this.destination = undefined
    this.leaving = false
    this.doorsArmed = false
    this.focused = undefined
  }

  create() {
    registerArt(this, this.world)
    const { world } = this
    const width = world.width * TILE_SIZE
    const height = world.height * TILE_SIZE

    this.buildGround()
    const collision = this.buildCollision()
    this.buildProps()
    const npcs = this.buildNpcs()

    const spawn = world.spawns[this.spawnId] ?? world.spawns[this.defaultSpawn]
    this.player = this.physics.add.sprite(...feet(spawn), 'player', 0).setOrigin(0.5, 1)
    this.player
      .setSize(10, 6)
      .setOffset((CHARACTER_WIDTH - 10) / 2, CHARACTER_HEIGHT - 6)
      .setCollideWorldBounds(true)
    this.companion = this.add
      .image(this.player.x + 17, this.player.y - 21, 'pi')
      .setDepth(8000)
      .setVisible(false)
    this.playerShadow = this.add.image(this.player.x, this.player.y, 'shadow').setDepth(1)
    this.physics.add.collider(this.player, collision)
    this.physics.add.collider(this.player, npcs)
    this.createPlayerAnimations()

    this.physics.world.setBounds(0, 0, width, height)
    const camera = this.cameras.main
    camera.startFollow(this.player, true, 0.15, 0.15)
    this.fitCamera(width, height)
    const resize = () => this.fitCamera(width, height)
    this.scale.on(Phaser.Scale.Events.RESIZE, resize)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scale.off(Phaser.Scale.Events.RESIZE, resize))
    camera.setRoundPixels(true).setBackgroundColor(world.buildings.length > 0 ? '#20544b' : '#152738')
    this.addAtmosphere(width, height)
    this.cursor = this.add
      .graphics()
      .lineStyle(1, 0xffffff, 0.96)
      .strokeEllipse(0, 0, 13, 7)
      .setDepth(8)
      .setVisible(false)
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const p = this.cameras.main.getWorldPoint(pointer.x, pointer.y)
      this.walkTo(p.x, p.y)
    })
    const arrow = this.add
      .graphics()
      .fillStyle(0x482439)
      .fillTriangle(-5, 0, 5, 0, 0, 6)
      .fillStyle(0xffdf52)
      .fillTriangle(-4, 1, 4, 1, 0, 5)
      .setDepth(9500)
    const pointToPlayer = () => {
      arrow.setVisible(!this.isPaused)
      const bob = Math.round(1.4 * Math.sin(this.time.now / 310))
      arrow.setPosition(this.player.x, this.player.y - CHARACTER_HEIGHT - 8 + bob)
    }
    this.events.on('update', pointToPlayer)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off('update', pointToPlayer))
    camera.fadeIn(250)

    this.prompt = this.add
      .text(0, 0, 'E', { fontFamily: 'monospace', fontSize: '8px', color: '#2b1d12', backgroundColor: '#fff8e1' })
      .setPadding(2, 0, 2, 0)
      .setOrigin(0.5, 1)
      .setDepth(DEPTH_BASE * 10)
      .setVisible(false)

    const keyboard = this.input.keyboard
    if (!keyboard) throw new Error('Teclado indisponível')
    this.cursors = keyboard.createCursorKeys()
    this.keys = keyboard.addKeys('W,A,S,D') as MovementKeys
    // Por evento, para um toque rápido não se perder; no keyup, para a mesma tecla não acionar
    // também o botão que recebe o foco no diálogo.
    keyboard.on('keyup-E', () => this.interact())
    keyboard.on('keyup-SPACE', () => this.interact())

    this.setPaused(this.bridge.overlayOpen)
    const subscriptions = [
      this.bridge.walkToDoor.on((to) => {
        const door = this.world.portals.find((portal) => portal.to === to)
        if (door) this.walkTo(door.x * TILE_SIZE + 8, door.y * TILE_SIZE + 8)
      }),
      this.bridge.paused.on((paused) => this.setPaused(paused)),
      this.bridge.action.on(() => this.interact()),
    ]
    const unsubscribe = () => subscriptions.forEach((off) => off())
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, unsubscribe)
    this.events.once(Phaser.Scenes.Events.DESTROY, unsubscribe)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.DESTROY, unsubscribe))

    this.bridge.location.emit(world.id)
    this.bridge.focus.emit(undefined)

    if (import.meta.env.DEV) {
      // Gancho para testes automatizados de ponta a ponta (não existe no build de produção).
      window.__devquestPlayerTile = () => ({
        x: this.player.x / TILE_SIZE - 0.5,
        y: (this.player.y - 3) / TILE_SIZE - 0.5,
        world: this.world.id,
      })
    }
  }

  update(time: number, delta: number) {
    const companion = this.bridge.companion
    this.companion.setVisible(!!companion)
    if (companion && !this.isPaused) {
      if (this.companion.texture.key !== companion) this.companion.setTexture(companion)
      const follow = 1 - Math.exp(-delta / 115)
      const x = this.player.x + (this.facing === 'right' ? -18 : 18)
      const y = this.player.y - 20 + 2 * Math.sin(time / 240)
      this.companion.x += (x - this.companion.x) * follow
      this.companion.y += (y - this.companion.y) * follow
      if (this.bridge.starTrail && time >= this.nextSpark && !this.reducedMotion.matches) {
        this.nextSpark = time + 170
        const spark = this.add
          .image(this.companion.x + Math.sin(time / 75) * 6, this.companion.y + 7, 'spark')
          .setDepth(7999)
        this.tweens.add({ targets: spark, y: spark.y + 10, scale: 0, duration: 680, onComplete: () => spark.destroy() })
      }
    }
    this.playerShadow.setPosition(this.player.x, this.player.y - 1)
    this.player.setDepth(DEPTH_BASE + this.player.y)
    if (this.isPaused || this.leaving) return
    for (const tree of this.trees) {
      const behind = Math.abs(this.player.x - tree.x) < 27 && this.player.y <= tree.y && this.player.y > tree.y - 56
      tree.setAlpha(behind ? 0.4 : 1)
    }

    const { stick } = this.bridge
    const left = this.cursors.left.isDown || this.keys.A.isDown
    const right = this.cursors.right.isDown || this.keys.D.isDown
    const up = this.cursors.up.isDown || this.keys.W.isDown
    const down = this.cursors.down.isDown || this.keys.S.isDown
    const direction = new Phaser.Math.Vector2(
      Number(right) - Number(left) || stick.x,
      Number(down) - Number(up) || stick.y,
    )
    if (direction.lengthSq() && this.route.length) this.cancelRoute()
    if (this.route.length) {
      // As casas da rota já foram validadas. Limitar o deslocamento ao próximo
      // centro evita ultrapassá-lo e oscilar em celulares com poucos quadros.
      const next = this.route[0]
      direction.set(next.x * TILE_SIZE + 8 - this.player.x, next.y * TILE_SIZE + 11 - this.player.y)
      const distance = direction.length()
      const stride = (SPEED * 1.5 * Math.min(delta, 100)) / 1000
      if (distance > stride) direction.setLength(stride)
      this.player.body?.reset(this.player.x + direction.x, this.player.y + direction.y)
      if (distance <= stride) {
        this.route.shift()
        if (!this.route.length) {
          const target = this.destination
          this.cancelRoute()
          if (target) {
            this.facing = target.x > next.x ? 'right' : target.x < next.x ? 'left' : target.y > next.y ? 'down' : 'up'
            direction.set(0, 0)
            this.bridge.interact.emit(target)
          }
        }
      }
    } else {
      direction.normalize().scale(SPEED)
      this.player.setVelocity(direction.x, direction.y)
    }
    this.animatePlayer(direction)

    const tile = { x: this.player.x / TILE_SIZE - 0.5, y: (this.player.y - 3) / TILE_SIZE - 0.5 }
    const entered = portalEntered(this.world, tile)
    if (!entered) {
      this.doorsArmed = true
    } else if (this.doorsArmed) {
      this.enter(entered)
      return
    }

    const door = portalNearby(this.world, tile)
    const nearby = findNearby(this.world, tile) ?? (door && this.doors.get(door))
    if (nearby !== this.focused) {
      this.focused = nearby
      this.bridge.focus.emit(nearby)
    }
    if (nearby) {
      const [x, y] = feet(nearby)
      this.prompt
        .setPosition(x, y - labelHeight(nearby.look) - 13)
        .setVisible(nearby.kind === 'npc' && !this.touch && !this.isPaused)
    } else {
      this.prompt.setVisible(false)
    }
  }

  /** Mundos menores que a tela (como a sala) ficam centralizados em vez de presos no canto. */
  private fitCamera(width: number, height: number) {
    const camera = this.cameras.main
    const { width: screenW, height: screenH } = this.scale
    const outside = this.world.buildings.length > 0
    camera.setZoom(
      outside
        ? Math.max(1.65, screenH / height, screenW / (width + 224))
        : Math.max(1.65, Math.min(screenW / width, screenH / height)),
    )
    const viewWidth = this.scale.width / camera.zoom
    const viewHeight = this.scale.height / camera.zoom
    const x = width < viewWidth ? (width - viewWidth) / 2 : 0
    const y = height < viewHeight ? (height - viewHeight) / 2 : 0
    camera.setBounds(x, y, Math.max(width, viewWidth), Math.max(height, viewHeight))
  }

  private cancelRoute() {
    this.route = []
    this.destination = undefined
    this.cursor.setVisible(false)
  }

  private walkTo(x: number, y: number) {
    if (this.isPaused || this.leaving) return
    const npc = this.world.interactables.find((item) => {
      const [fx, fy] = feet(item)
      return Math.abs(x - fx) < CHARACTER_WIDTH / 2 && y >= fy - CHARACTER_HEIGHT - 12 && y <= fy + 3
    })
    const building = this.world.buildings.find(
      (b) =>
        x >= b.x * 16 &&
        x < (b.x + b.width) * 16 &&
        y >= b.y * 16 - 12 &&
        (y < (b.y + b.height) * 16 ||
          (this.world.id === 'vila' && Math.abs(x - (b.x + b.width / 2) * 16) < 32 && y <= (b.y + b.height) * 16 + 19)),
    )
    const target = npc ?? building?.doors[0] ?? { x: Math.floor(x / 16), y: Math.floor(y / 16) }
    const from = { x: this.player.x / 16 - 0.5, y: (this.player.y - 3) / 16 - 0.5 }
    this.cancelRoute()
    if (portalEntered(this.world, target)) this.doorsArmed = true
    this.route = routeTo(this.world, from, target, !!npc)
    if (!this.route.length) return
    const end = this.route.at(-1)!
    if (npc?.kind === 'npc' && end.y === npc.y) {
      // Alguns pixels de folga para a aba do boné e os penteados, ainda ao alcance de E.
      const side = end.x - npc.x
      const beyond = { x: end.x + side, y: end.y }
      if (isWalkable(this.world, beyond) && !portalEntered(this.world, beyond)) {
        this.route.push({ x: end.x + (side * 7) / TILE_SIZE, y: end.y })
      }
    }
    this.destination = npc
    this.cursor.setPosition(target.x * 16 + 8, target.y * 16 + 14).setVisible(true)
  }

  private interact() {
    if (this.isPaused || this.leaving || !this.focused) return
    if (this.focused.kind === 'door') {
      const portal = [...this.doors].find(([, door]) => door === this.focused)?.[0]
      if (portal) this.enter(portal)
      return
    }
    this.bridge.interact.emit(this.focused)
  }

  private enter(portal: Portal) {
    this.leaving = true
    this.player.setVelocity(0, 0)
    this.prompt.setVisible(false)
    this.bridge.focus.emit(undefined)
    this.cameras.main.fadeOut(250)
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () =>
      this.scene.start(portal.to, { spawn: portal.spawn }),
    )
  }

  /**
   * Com um diálogo aberto, o jogo para e devolve as teclas (Espaço, Enter, setas) à página,
   * para que os botões do diálogo funcionem pelo teclado.
   */
  private setPaused(paused: boolean) {
    this.isPaused = paused
    const keyboard = this.input.keyboard
    if (!keyboard || !this.player?.body) return
    if (paused) {
      this.prompt.setVisible(false)
      this.cancelRoute()
      this.bridge.stick.x = this.bridge.stick.y = 0
      this.player.setVelocity(0, 0)
      this.player.anims.stop()
      keyboard.disableGlobalCapture()
      keyboard.resetKeys()
    } else {
      keyboard.enableGlobalCapture()
    }
  }

  private buildGround() {
    const { world } = this
    if (world.buildings.length > 0) {
      const key = 'lawn-' + world.id
      if (!this.textures.exists(key)) this.textures.addCanvas(key, lawn(world))
      this.add.image(0, 0, key).setOrigin(0)
      if (world.id === 'vila') animateRiver(this, world)
      for (const portal of world.portals) {
        if (portal.to !== 'patio' && portal.to !== 'vila') continue
        const [x, y] = feet(portal)
        const sign = this.add.graphics().setDepth(5)
        for (const dy of [0, 6]) {
          const v = y - 16 + dy
          const dir = portal.to === 'vila' ? 1 : -1
          sign.fillStyle(0x874729).fillTriangle(x - 6, v, x + 6, v, x, v + 5 * dir)
          sign.fillStyle(0xfff9b0).fillTriangle(x - 4, v, x + 4, v, x, v + 3 * dir)
        }
      }
      // Bosque para além dos limites transitáveis, inclusive nas telas largas.
      for (let i = -12; i < world.width + 12; i++) {
        for (let j = 0; j < world.height + 2; j++) {
          if (i >= 0 && i < world.width && j > 0 && j < world.height) continue
          if (world.id === 'patio' && j >= world.height && i >= 14 && i <= 17) continue
          if (world.id === 'vila' && j === 0 && i >= 11 && i <= 14) continue
          this.add
            .image(i * 16 + variant(i, j, 7), j * 16 + 27, ['pine', 'oak', 'lime', 'oak'][variant(i, j, 4)])
            .setOrigin(0.5, 1)
            .setDepth(j >= world.height ? 1500 : 0)
        }
      }
      return
    }
    const data = world.ground.map((row, y) => row.map((tile, x) => groundIndex(tile, x, y, world.ground[y - 1]?.[x])))
    const map = this.make.tilemap({ data, tileWidth: TILE_SIZE, tileHeight: TILE_SIZE })
    const tileset = map.addTilesetImage('ground')
    if (!tileset || !map.createLayer(0, tileset, 0, 0)) throw new Error('Falha ao montar o chão')
    decorateRoom(this, world)
  }

  /** Camada invisível só com as casas sólidas. */
  private buildCollision() {
    const data = this.world.tiles.map((row) => row.map((tile) => (SOLID_TILES.has(tile) ? 0 : -1)))
    const map = this.make.tilemap({ data, tileWidth: TILE_SIZE, tileHeight: TILE_SIZE })
    const tileset = map.addTilesetImage('ground')
    const layer = tileset && map.createLayer(0, tileset, 0, 0)
    if (!layer) throw new Error('Falha ao montar as colisões')
    layer.setCollision(0).setVisible(false)
    return layer
  }

  private buildProps() {
    const { world } = this
    for (const building of world.buildings) {
      const bottom = (building.y + building.height) * TILE_SIZE
      if (world.id === 'vila') {
        this.add
          .text((building.x + building.width / 2) * 16, bottom + 6, building.name, {
            fontFamily: 'sans-serif',
            fontSize: '7px',
            fontStyle: 'bold',
            color: '#fff3cf',
            backgroundColor: '#203342ee',
            padding: { x: 4, y: 2 },
          })
          .setOrigin(0.5, 0)
          .setResolution(4)
          .setDepth(50)
      }
      this.add
        .image(building.x * TILE_SIZE - 8, bottom, `building-${building.style}`)
        .setOrigin(0, 1)
        .setDepth(DEPTH_BASE + bottom - 1)
      this.add
        .image((building.x + building.width / 2) * TILE_SIZE, bottom + 2, 'shadow')
        .setDisplaySize(building.width * TILE_SIZE, 8)
        .setDepth(1)
    }

    world.tiles.forEach((row, y) =>
      row.forEach((tile, x) => {
        const [fx, fy] = feet({ x, y })
        const prop = (key: string, shadowWidth?: number) => {
          if (shadowWidth)
            this.add
              .image(fx, fy - 1, 'shadow')
              .setDisplaySize(shadowWidth, 6)
              .setDepth(1)
          return this.add
            .image(fx, fy, key)
            .setOrigin(0.5, 1)
            .setDepth(DEPTH_BASE + fy)
        }
        switch (tile) {
          case TILE.TREE:
            this.trees.push(prop(['pine', 'oak', 'bloom', 'oak', 'lime', 'pine'][variant(x, y, 6)], 22))
            break
          case TILE.BUSH:
            prop('bush', 14)
            break
          case TILE.BENCH:
            prop('bench', 16)
            break
          case TILE.SIGN:
            prop('sign', 12)
            break
          case TILE.DESK:
            prop('desk', 16)
            break
          case TILE.PLANT:
            prop('plant', 12)
            break
          case TILE.FLOWERS:
            this.add.image(fx, fy, 'flowers').setOrigin(0.5, 1).setDepth(2)
            break
          case TILE.BOARD:
            this.add.image(fx, fy, 'board').setOrigin(0.5, 1).setDepth(3)
            break
          case TILE.WATER:
            if (world.id === 'vila') break
            this.add
              .sprite(fx, fy, 'water', variant(x, y, 3))
              .setOrigin(0.5, 1)
              .setDepth(2)
              .play('water-shimmer')
            this.addStoneRim(x, y)
            if (world.tiles[y + 1]?.[x] !== TILE.WATER && row[x - 1] === TILE.WATER && row[x + 1] === TILE.WATER) {
              this.add
                .sprite(fx, fy + 5, 'fountain')
                .setOrigin(0.5, 1)
                .setDepth(4)
                .play('cascade')
            }
            break
          case TILE.WALL:
            // Janelas na parede (não sobre a lousa nem no topo).
            if (y === 2 && [3, 4, 11, 12].includes(x)) prop('shelf')
            if (y === 2 && [2, 13].includes(x)) {
              this.add.image(fx, fy, 'window').setOrigin(0.5, 1).setDepth(3)
              this.add
                .image(fx, fy + 10, 'glow')
                .setScale(0.7, 0.5)
                .setAlpha(0.35)
                .setBlendMode(Phaser.BlendModes.ADD)
                .setDepth(4)
            }
            break
          case TILE.LAMP: {
            prop('lamp', 10)
            const light = this.add
              .image(fx, fy - 26, 'glow')
              .setBlendMode(Phaser.BlendModes.ADD)
              .setDepth(DEPTH_BASE * 5)
            this.tweens.add({
              targets: light,
              alpha: { from: 0.75, to: 1 },
              duration: 1400,
              yoyo: true,
              repeat: -1,
              ease: 'Sine.inOut',
            })
            break
          }
        }
      }),
    )
  }

  /** Borda de pedra nos lados da água que dão para fora. */
  private addStoneRim(x: number, y: number) {
    const water = (dx: number, dy: number) => this.world.tiles[y + dy]?.[x + dx] === TILE.WATER
    const rim = this.add.graphics().setDepth(2.5)
    const left = x * TILE_SIZE
    const top = y * TILE_SIZE
    const stone = (rx: number, ry: number, w: number, h: number) => {
      rim.fillStyle(0x8f877e).fillRect(rx, ry, w, h)
      rim.fillStyle(0xc9c2b8).fillRect(rx, ry, w, Math.max(1, h - 2))
    }
    if (!water(0, -1)) stone(left - 2, top - 3, TILE_SIZE + 4, 4)
    if (!water(0, 1)) stone(left - 2, top + TILE_SIZE - 1, TILE_SIZE + 4, 4)
    if (!water(-1, 0)) stone(left - 3, top - 2, 4, TILE_SIZE + 4)
    if (!water(1, 0)) stone(left + TILE_SIZE - 1, top - 2, 4, TILE_SIZE + 4)
  }

  private buildNpcs() {
    const npcs = this.physics.add.staticGroup()
    for (const npc of this.world.interactables) {
      if (npc.kind !== 'npc') continue
      const [x, y] = feet(npc)
      this.add.image(x, y - 1, 'shadow').setDepth(1)
      const sprite = npcs.create(x, y, `npc-${npc.id}`, 0) as Phaser.Physics.Arcade.Sprite
      sprite.setOrigin(0.5, 1).setDepth(DEPTH_BASE + y)
      sprite.refreshBody()
      const body = sprite.body as Phaser.Physics.Arcade.StaticBody
      body.setSize(14, 11).setOffset((CHARACTER_WIDTH - 14) / 2, CHARACTER_HEIGHT - 11)
      const tag = npc.name.split(',')[0]
      const nameplate = this.add
        .text(x, y - labelHeight(npc.look), tag, {
          fontFamily: 'sans-serif',
          fontStyle: 'bold',
          fontSize: this.world.buildings.length > 0 ? '7px' : this.scale.width < 640 ? '7px' : '5px',
          color: '#fffbe1',
          backgroundColor: '#203342e8',
          padding: { x: 3, y: 1 },
        })
        .setResolution(4)
        .setOrigin(0.5, 1)
        .setDepth(9000)
      const rival = npc.duel
      if (rival) {
        const star = this.add
          .image(x + nameplate.width / 2 + 4, nameplate.y - nameplate.height / 2, 'spark')
          .setDepth(9001)
        const refresh = () => star.setVisible(this.bridge.victories.has(rival))
        refresh()
        const unsubscribe = this.bridge.scoresChanged.on(refresh)
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, unsubscribe)
      }
      this.time.addEvent({
        delay: 2900 + variant(npc.x, npc.y, 17) * 105,
        loop: true,
        callback: () => {
          sprite.setFrame(1)
          this.time.delayedCall(130, () => sprite.setFrame(0))
        },
      })
      const robot = npc.look === 'bit' || npc.look === 'ada'
      this.tweens.add({
        targets: sprite,
        ...(robot ? { y: y - 3 } : { scaleY: 1.025 }),
        duration: 1100 + variant(npc.x, npc.y, 5) * 120,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      })
    }
    return npcs
  }

  private createPlayerAnimations() {
    for (const [name, frames] of Object.entries(CHARACTER_FRAMES)) {
      const key = `player-${name}`
      if (this.anims.exists(key)) continue
      this.anims.create({
        key,
        frames: [frames[1], frames[0], frames[2], frames[0]].map((frame) => ({ key: 'player', frame })),
        frameRate: 8,
        repeat: -1,
      })
    }
  }

  private animatePlayer(direction: Phaser.Math.Vector2) {
    if (direction.lengthSq() > 0) {
      this.facing =
        Math.abs(direction.x) > Math.abs(direction.y)
          ? direction.x > 0
            ? 'right'
            : 'left'
          : direction.y > 0
            ? 'down'
            : 'up'
    }
    const sheet = this.facing === 'left' || this.facing === 'right' ? 'side' : this.facing
    this.player.setFlipX(this.facing === 'left')
    if (direction.lengthSq() > 0) {
      this.player.anims.play(`player-${sheet}`, true)
    } else {
      this.player.anims.stop()
      this.player.setFrame(CHARACTER_FRAMES[sheet][0])
    }
  }

  /** Pétalas e pólen ao ar livre, poeira na luz da sala. */
  private addAtmosphere(width: number, height: number) {
    const outdoors = this.world.buildings.length > 0
    if (this.reducedMotion.matches) return
    if (outdoors) {
      this.add
        .particles(0, 0, 'petal', {
          x: { min: -32, max: width },
          y: { min: -10, max: height * 0.7 },
          lifespan: 6500,
          speedX: { min: 6, max: 16 },
          speedY: { min: 10, max: 19 },
          rotate: { start: 0, end: 390 },
          scale: { start: 0.95, end: 0.5 },
          alpha: { start: 1, end: 0 },
          frequency: 420,
        })
        .setDepth(5500)
    }
    this.add
      .particles(0, 0, 'mote', {
        x: { min: 0, max: width },
        y: { min: 0, max: height },
        lifespan: { min: 4000, max: 7000 },
        speedX: { min: -6, max: 6 },
        speedY: outdoors ? { min: -10, max: -3 } : { min: -3, max: 3 },
        scale: { min: 0.4, max: 1 },
        alpha: { start: 0, end: 0, ease: (t: number) => Math.sin(t * Math.PI) * 0.9 },
        frequency: outdoors ? 220 : 400,
        blendMode: Phaser.BlendModes.ADD,
      })
      .setDepth(DEPTH_BASE * 6)
  }
}

/** Ponto de apoio de algo numa casa: centro da borda de baixo. */
function feet(point: { x: number; y: number }): [number, number] {
  return [point.x * TILE_SIZE + TILE_SIZE / 2, (point.y + 1) * TILE_SIZE]
}

function groundIndex(tile: TileId, x: number, y: number, above: TileId | undefined): number {
  switch (tile) {
    case TILE.PATH:
      return GROUND.PATH
    case TILE.FLOOR:
      return GROUND.FLOOR
    case TILE.RUG:
      return GROUND.RUG
    case TILE.WALL:
      return above === TILE.VOID ? GROUND.WALL_TOP : GROUND.WALL
    case TILE.VOID:
      return GROUND.VOID
    default:
      return GROUND.GRASS[variant(x, y, 6) < 4 ? variant(x, y, 6) % 2 : 2]
  }
}

/** Registra as texturas geradas (uma vez por jogo) e as do mundo atual (personagens, prédios). */
function registerArt(scene: Phaser.Scene, world: WorldMap) {
  const textures = scene.textures
  if (!textures.exists('ground')) {
    textures.addCanvas('ground', createGroundTileset())
    for (const art of createPropArt()) {
      const texture = textures.addCanvas(art.key, art.canvas)
      if (texture && art.frameWidth) {
        for (let frame = 0; frame < (art.frames ?? 1); frame++) {
          texture.add(frame, 0, frame * art.frameWidth, 0, art.frameWidth, art.canvas.height)
        }
      }
    }
    scene.anims.create({
      key: 'cascade',
      frames: [0, 1, 2, 3].map((frame) => ({ key: 'fountain', frame })),
      frameRate: 6,
      repeat: -1,
    })
    scene.anims.create({
      key: 'water-shimmer',
      frames: [0, 1, 2].map((frame) => ({ key: 'water', frame })),
      frameRate: 3,
      repeat: -1,
    })
  }

  const characters: [string, CharacterLook][] = [['player', 'player']]
  for (const item of world.interactables) {
    if (item.look) characters.push([`npc-${item.id}`, item.look])
  }
  for (const [key, look] of characters) {
    if (textures.exists(key)) continue
    const sheet = createCharacterCanvas(look)
    const texture = textures.addCanvas(key, sheet)
    for (let frame = 0; frame < sheet.width / CHARACTER_WIDTH; frame++) {
      texture?.add(frame, 0, frame * CHARACTER_WIDTH, 0, CHARACTER_WIDTH, CHARACTER_HEIGHT)
    }
  }

  for (const building of world.buildings) {
    const key = `building-${building.style}`
    if (!textures.exists(key)) textures.addCanvas(key, createBuildingCanvas(building))
  }
}

declare global {
  interface Window {
    __devquestPlayerTile?: () => { x: number; y: number; world: string }
  }
}
