/**
 * Mapas descritos em texto: cada caractere é um tile. Marcadores (dígitos e '@') posicionam
 * personagens, placas e o ponto de partida sobre um tile de chão.
 */
export const TILE = {
  GRASS: 0,
  PATH: 1,
  FLOOR: 2,
  WALL: 3,
  DOOR: 4,
  TREE: 5,
  BENCH: 6,
  FLOWERS: 7,
  WATER: 8,
  DESK: 9,
  BOARD: 10,
  SIGN: 11,
} as const

export type TileId = (typeof TILE)[keyof typeof TILE]

export const TILE_COUNT = Object.keys(TILE).length

export const SOLID_TILES: ReadonlySet<TileId> = new Set([
  TILE.WALL,
  TILE.TREE,
  TILE.BENCH,
  TILE.WATER,
  TILE.DESK,
  TILE.BOARD,
  TILE.SIGN,
])

const LEGEND: Record<string, TileId> = {
  '.': TILE.GRASS,
  ',': TILE.PATH,
  _: TILE.FLOOR,
  '#': TILE.WALL,
  D: TILE.DOOR,
  T: TILE.TREE,
  B: TILE.BENCH,
  F: TILE.FLOWERS,
  W: TILE.WATER,
  d: TILE.DESK,
  L: TILE.BOARD,
}

export type CharacterLook = { hair: string; shirt: string; pants: string; skin: string }

export type Interactable = {
  id: string
  kind: 'npc' | 'sign'
  name: string
  /** Falas mostradas em sequência. */
  lines: string[]
  /** Ação especial ao fim da conversa. */
  action?: 'today-mission'
  look?: CharacterLook
}

export type Marker =
  | { type: 'spawn'; ground: TileId }
  | { type: 'interactable'; ground: TileId; interactable: Interactable }

export type Point = { x: number; y: number }

export type PlacedInteractable = Interactable & Point

export type WorldMap = {
  width: number
  height: number
  tiles: TileId[][]
  spawn: Point
  interactables: PlacedInteractable[]
}

export function parseMap(rows: readonly string[], markers: Record<string, Marker>): WorldMap {
  const width = rows[0]?.length ?? 0
  let spawn: Point | undefined
  const interactables: PlacedInteractable[] = []

  const tiles = rows.map((row, y) => {
    if (row.length !== width) throw new Error(`Linha ${y} tem ${row.length} colunas; esperado ${width}`)
    return [...row].map((char, x): TileId => {
      const marker = markers[char]
      if (marker?.type === 'spawn') {
        spawn = { x, y }
        return marker.ground
      }
      if (marker?.type === 'interactable') {
        interactables.push({ ...marker.interactable, x, y })
        return marker.interactable.kind === 'sign' ? TILE.SIGN : marker.ground
      }
      const tile = LEGEND[char]
      if (tile === undefined) throw new Error(`Caractere desconhecido '${char}' em (${x}, ${y})`)
      return tile
    })
  })

  if (!spawn) throw new Error('Mapa sem ponto de partida (@)')
  return { width, height: rows.length, tiles, spawn, interactables }
}

/** Personagens também bloqueiam a passagem. */
export function isWalkable(world: WorldMap, { x, y }: Point): boolean {
  const tile = world.tiles[y]?.[x]
  if (tile === undefined || SOLID_TILES.has(tile)) return false
  return !world.interactables.some((i) => i.x === x && i.y === y)
}

/**
 * Interagível mais próximo do jogador, se estiver ao alcance. Posições em tiles; o jogador
 * pode estar entre dois tiles.
 */
export function findNearby(
  world: WorldMap,
  player: Point,
  reach = 1.6,
): PlacedInteractable | undefined {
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
