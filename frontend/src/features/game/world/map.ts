/**
 * Mundos descritos em texto: cada caractere é uma casa do mapa. Marcadores posicionam pontos de
 * chegada, portas (que levam a outro mundo) e interagíveis (personagens e placas).
 */
export const TILE = {
  GRASS: 0,
  PATH: 1,
  FLOOR: 2,
  WALL: 3,
  VOID: 4,
  TREE: 5,
  BENCH: 6,
  FLOWERS: 7,
  WATER: 8,
  DESK: 9,
  BOARD: 10,
  SIGN: 11,
  LAMP: 12,
  BUSH: 13,
  BUILDING: 14,
  PLANT: 15,
  RUG: 16,
} as const

export type TileId = (typeof TILE)[keyof typeof TILE]

export const SOLID_TILES: ReadonlySet<TileId> = new Set([
  TILE.WALL,
  TILE.VOID,
  TILE.TREE,
  TILE.BENCH,
  TILE.WATER,
  TILE.DESK,
  TILE.BOARD,
  TILE.SIGN,
  TILE.LAMP,
  TILE.BUSH,
  TILE.BUILDING,
  TILE.PLANT,
])

const LEGEND: Record<string, TileId> = {
  '.': TILE.GRASS,
  ',': TILE.PATH,
  _: TILE.FLOOR,
  '#': TILE.WALL,
  X: TILE.VOID,
  T: TILE.TREE,
  B: TILE.BENCH,
  F: TILE.FLOWERS,
  W: TILE.WATER,
  d: TILE.DESK,
  L: TILE.BOARD,
  l: TILE.LAMP,
  b: TILE.BUSH,
  p: TILE.PLANT,
  r: TILE.RUG,
}

export type WorldId = 'patio' | 'sala-bancos' | 'laboratorio' | 'vila' | 'atelie' | 'pomar' | 'correio'

export type CharacterLook = 'player' | 'zeca' | 'luna' | 'bia' | 'helena' | 'ravi' | 'bit' | 'ada' | 'iris' | 'nico' | 'sol' | 'jun'

export type Interactable = {
  id: string
  kind: 'npc' | 'sign' | 'door'
  name: string
  /** Falas mostradas em sequência. */
  lines: string[]
  /** Ação especial ao fim da conversa. */
  action?: 'today-mission'
  duel?: import('../duels').DuelId
  look?: CharacterLook
}

export type BuildingStyle = 'school' | 'lab' | 'atelie' | 'pomar' | 'correio'

export type Marker =
  | { type: 'spawn'; ground: TileId; id: string }
  | { type: 'portal'; ground: TileId; to: WorldId; spawn: string; label: string }
  | { type: 'interactable'; ground: TileId; interactable: Interactable }

export type WorldDefinition = {
  id: WorldId
  location: string
  rows: readonly string[]
  markers: Record<string, Marker>
  /** Onde se chega quando a cena começa sem uma porta de origem (início do jogo). */
  defaultSpawn: string
  /** Letras que formam prédios (retângulos sólidos desenhados como fachada). */
  buildings?: Record<string, { style: BuildingStyle; name: string }>
}

export type Point = { x: number; y: number }
export type PlacedInteractable = Interactable & Point
export type Portal = Point & { to: WorldId; spawn: string; label: string }
export type Building = {
  style: BuildingStyle
  name: string
  x: number
  y: number
  width: number
  height: number
  doors: Point[]
}

export type WorldMap = {
  id: WorldId
  location: string
  width: number
  height: number
  tiles: TileId[][]
  /** Chão desenhado sob cada casa (grama sob a árvore, assoalho sob a mesa...). */
  ground: TileId[][]
  spawns: Record<string, Point>
  portals: Portal[]
  interactables: PlacedInteractable[]
  buildings: Building[]
}

export function parseWorld(definition: WorldDefinition): WorldMap {
  const { rows, markers, buildings: buildingDefs = {} } = definition
  const width = rows[0]?.length ?? 0
  const spawns: Record<string, Point> = {}
  const portals: Portal[] = []
  const interactables: PlacedInteractable[] = []
  const footprints = new Map<string, Point[]>()
  const ground: TileId[][] = []

  const tiles = rows.map((row, y) => {
    if (row.length !== width) throw new Error(`Linha ${y} tem ${row.length} colunas; esperado ${width}`)
    ground[y] = []
    return [...row].map((char, x): TileId => {
      const marker = markers[char]
      ground[y][x] = marker ? marker.ground : buildingDefs[char] ? TILE.GRASS : groundUnder(LEGEND[char])
      if (marker?.type === 'spawn') {
        spawns[marker.id] = { x, y }
        return marker.ground
      }
      if (marker?.type === 'portal') {
        portals.push({ x, y, to: marker.to, spawn: marker.spawn, label: marker.label })
        return marker.ground
      }
      if (marker?.type === 'interactable') {
        interactables.push({ ...marker.interactable, x, y })
        return marker.interactable.kind === 'sign' ? TILE.SIGN : marker.ground
      }
      if (buildingDefs[char]) {
        footprints.set(char, [...(footprints.get(char) ?? []), { x, y }])
        return TILE.BUILDING
      }
      const tile = LEGEND[char]
      if (tile === undefined) throw new Error(`Caractere desconhecido '${char}' em (${x}, ${y})`)
      return tile
    })
  })

  if (Object.keys(spawns).length === 0) throw new Error('Mundo sem ponto de chegada')

  const buildings = [...footprints].map(([char, points]): Building => {
    const xs = points.map((p) => p.x)
    const ys = points.map((p) => p.y)
    const box = { x: Math.min(...xs), y: Math.min(...ys), width: 0, height: 0 }
    box.width = Math.max(...xs) - box.x + 1
    box.height = Math.max(...ys) - box.y + 1
    const doors = portals.filter(
      (p) => p.x >= box.x && p.x < box.x + box.width && p.y >= box.y && p.y < box.y + box.height,
    )
    return { ...buildingDefs[char], ...box, doors: doors.map(({ x, y }) => ({ x, y })) }
  })

  return {
    id: definition.id,
    location: definition.location,
    width,
    height: rows.length,
    tiles,
    ground,
    spawns,
    portals,
    interactables,
    buildings,
  }
}

function groundUnder(tile: TileId | undefined): TileId {
  switch (tile) {
    case TILE.PATH:
    case TILE.WATER:
      return TILE.PATH
    case TILE.FLOOR:
    case TILE.DESK:
    case TILE.PLANT:
      return TILE.FLOOR
    case TILE.RUG:
      return TILE.RUG
    case TILE.WALL:
    case TILE.BOARD:
      return TILE.WALL
    case TILE.VOID:
      return TILE.VOID
    default:
      return TILE.GRASS
  }
}

/** Personagens e placas também bloqueiam a passagem. */
export function isWalkable(world: WorldMap, { x, y }: Point): boolean {
  const tile = world.tiles[y]?.[x]
  if (tile === undefined || SOLID_TILES.has(tile)) return false
  return !world.interactables.some((i) => i.x === x && i.y === y)
}

/**
 * Interagível mais próximo do jogador, se estiver ao alcance. Posições em casas; o jogador
 * pode estar entre duas.
 */
export function findNearby(world: WorldMap, player: Point, reach = 1.6): PlacedInteractable | undefined {
  let best: PlacedInteractable | undefined
  let bestDistance = reach
  for (const item of world.interactables) {
    const distance = Math.hypot(item.x - player.x, item.y - player.y)
    if (distance <= bestDistance) {
      best = item
      bestDistance = distance
    }
  }
  return best
}

/**
 * Porta em que o jogador está entrando. Tolerante: basta chegar perto do vão, sem precisar
 * estar alinhado ao pixel (a fachada em volta impede chegar ao centro exato).
 */
export function portalEntered(world: WorldMap, player: Point, tolerance = 0.75): Portal | undefined {
  return world.portals.find((p) => Math.abs(p.x - player.x) <= tolerance && Math.abs(p.y - player.y) <= tolerance)
}

/** Porta ao alcance para entrar com E. */
export function portalNearby(world: WorldMap, player: Point, reach = 1.6): Portal | undefined {
  return world.portals.find((p) => Math.hypot(p.x - player.x, p.y - player.y) <= reach)
}

/** Rota mais curta em quatro direções. Nunca atravessa uma porta como atalho. */
export function routeTo(world: WorldMap, from: Point, target: Point, talk = false): Point[] {
  const start = { x: Math.round(from.x), y: Math.round(from.y) }
  const queue = [start]
  const previous = new Map<Point, Point>()
  const key = (p: Point) => p.y * world.width + p.x
  const seen = new Set([key(start)])
  // Em conversas, prefira chegar de lado para não encobrir o rosto do personagem.
  let end: Point | undefined
  for (const current of queue) {
    const { x, y } = current
    const distance = Math.abs(x - target.x) + Math.abs(y - target.y)
    if (distance === (talk ? 1 : 0)) {
      if (y === target.y) {
        end = current
        break
      }
      end ??= current
    }
    for (const next of [
      { x: x + 1, y },
      { x: x - 1, y },
      { x, y: y + 1 },
      { x, y: y - 1 },
    ]) {
      if (seen.has(key(next)) || !isWalkable(world, next)) continue
      if (portalEntered(world, next) && (next.x !== target.x || next.y !== target.y)) continue
      previous.set(next, current)
      queue.push(next)
      seen.add(key(next))
    }
  }
  const route: Point[] = []
  for (let step = end; step; step = previous.get(step)) route.unshift(step)
  return route
}
