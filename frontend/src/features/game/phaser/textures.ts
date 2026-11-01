import { TILE, TILE_COUNT, type CharacterLook, type TileId } from '../world/map'

/**
 * Pixel art provisória desenhada por código (16×16). Para trocar por um pacote de arte,
 * basta gerar as mesmas chaves de textura a partir de imagens.
 */
export const TILE_SIZE = 16

type Paint = (x: number, y: number, w: number, h: number, color: string) => void

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function speckle(paint: Paint, seed: number, colors: string[], count: number) {
  const random = seeded(seed)
  for (let i = 0; i < count; i++) {
    paint(Math.floor(random() * 16), Math.floor(random() * 16), 1, 1, colors[i % colors.length])
  }
}

const grass = (p: Paint) => {
  p(0, 0, 16, 16, '#5aa25a')
  speckle(p, 7, ['#4a8f4a', '#6cb86c'], 14)
}

const floor = (p: Paint) => {
  p(0, 0, 16, 16, '#b98a5a')
  for (const y of [3, 7, 11, 15]) p(0, y, 16, 1, '#a5774a')
  p(5, 0, 1, 3, '#a5774a')
  p(11, 4, 1, 3, '#a5774a')
  p(3, 8, 1, 3, '#a5774a')
  p(9, 12, 1, 3, '#a5774a')
}

const wall = (p: Paint) => {
  p(0, 0, 16, 16, '#b5523b')
  for (const y of [3, 7, 11, 15]) p(0, y, 16, 1, '#8c3d2c')
  for (let row = 0; row < 4; row++) {
    const offset = row % 2 === 0 ? 4 : 0
    p(offset, row * 4, 1, 3, '#8c3d2c')
    p(offset + 8, row * 4, 1, 3, '#8c3d2c')
  }
}

const DRAW: Record<TileId, (p: Paint) => void> = {
  [TILE.GRASS]: grass,
  [TILE.PATH]: (p) => {
    p(0, 0, 16, 16, '#d9c19a')
    speckle(p, 11, ['#c4a97f', '#e6d2ae'], 12)
  },
  [TILE.FLOOR]: floor,
  [TILE.WALL]: wall,
  [TILE.DOOR]: (p) => {
    wall(p)
    p(3, 1, 10, 15, '#6b4226')
    p(4, 2, 8, 6, '#5a361e')
    p(4, 9, 8, 6, '#5a361e')
    p(10, 9, 1, 1, '#e0c060')
  },
  [TILE.TREE]: (p) => {
    grass(p)
    p(6, 11, 4, 5, '#6b4226')
    p(3, 1, 10, 10, '#2e7d32')
    p(2, 3, 12, 6, '#2e7d32')
    p(4, 2, 4, 3, '#43a047')
    p(9, 5, 3, 2, '#43a047')
  },
  [TILE.BENCH]: (p) => {
    grass(p)
    p(1, 3, 14, 2, '#8d6e63')
    p(1, 7, 14, 3, '#a1887f')
    p(2, 10, 2, 4, '#5d4037')
    p(12, 10, 2, 4, '#5d4037')
  },
  [TILE.FLOWERS]: (p) => {
    grass(p)
    for (const [x, y, c] of [
      [3, 3, '#e74c3c'],
      [10, 4, '#f1c40f'],
      [6, 9, '#ffffff'],
      [12, 11, '#e74c3c'],
      [2, 12, '#f1c40f'],
    ] as const) {
      p(x, y, 2, 2, c)
      p(x, y + 2, 1, 2, '#2e7d32')
    }
  },
  [TILE.WATER]: (p) => {
    p(0, 0, 16, 16, '#3b8fd6')
    p(2, 4, 5, 1, '#67b3ef')
    p(9, 9, 5, 1, '#67b3ef')
    p(4, 13, 4, 1, '#67b3ef')
  },
  [TILE.DESK]: (p) => {
    floor(p)
    p(1, 7, 14, 4, '#7b5a3a')
    p(2, 11, 2, 5, '#4e342e')
    p(12, 11, 2, 5, '#4e342e')
    p(4, 1, 8, 6, '#263238')
    p(5, 2, 6, 4, '#1e272e')
    p(6, 3, 3, 1, '#7ee787')
    p(6, 4, 4, 1, '#79c0ff')
  },
  [TILE.BOARD]: (p) => {
    floor(p)
    p(0, 1, 16, 11, '#8d6e63')
    p(1, 2, 14, 9, '#2d5a3d')
    p(3, 4, 7, 1, '#e8f5e9')
    p(3, 7, 10, 1, '#e8f5e9')
  },
  [TILE.SIGN]: (p) => {
    grass(p)
    p(7, 8, 2, 8, '#6b4226')
    p(2, 2, 12, 7, '#a0764a')
    p(4, 4, 8, 1, '#5a361e')
    p(4, 6, 6, 1, '#5a361e')
  },
}

function canvas(width: number, height: number) {
  const element = document.createElement('canvas')
  element.width = width
  element.height = height
  const context = element.getContext('2d')
  if (!context) throw new Error('Canvas 2D indisponível')
  return { element, context }
}

/** Todos os tiles lado a lado, na ordem dos ids de TILE. */
export function createTilesetCanvas(): HTMLCanvasElement {
  const { element, context } = canvas(TILE_SIZE * TILE_COUNT, TILE_SIZE)
  for (let id = 0; id < TILE_COUNT; id++) {
    const offset = id * TILE_SIZE
    DRAW[id as TileId]((x, y, w, h, color) => {
      context.fillStyle = color
      context.fillRect(offset + x, y, w, h)
    })
  }
  return element
}

/** Dois quadros (parado/passo), lado a lado. */
export function createCharacterCanvas(look: CharacterLook): HTMLCanvasElement {
  const { element, context } = canvas(TILE_SIZE * 2, TILE_SIZE)
  for (let frame = 0; frame < 2; frame++) {
    const p: Paint = (x, y, w, h, color) => {
      context.fillStyle = color
      context.fillRect(frame * TILE_SIZE + x, y, w, h)
    }
    p(5, 1, 6, 3, look.hair)
    p(5, 4, 6, 4, look.skin)
    p(4, 2, 1, 3, look.hair)
    p(11, 2, 1, 3, look.hair)
    p(6, 5, 1, 1, '#1b1b1b')
    p(9, 5, 1, 1, '#1b1b1b')
    p(4, 8, 8, 5, look.shirt)
    p(3, 9, 1, 3, look.skin)
    p(12, 9, 1, 3, look.skin)
    if (frame === 0) {
      p(5, 13, 2, 2, look.pants)
      p(9, 13, 2, 2, look.pants)
      p(5, 15, 2, 1, '#2b2b2b')
      p(9, 15, 2, 1, '#2b2b2b')
    } else {
      p(4, 13, 2, 2, look.pants)
      p(10, 13, 2, 1, look.pants)
      p(4, 15, 2, 1, '#2b2b2b')
      p(10, 14, 2, 1, '#2b2b2b')
    }
  }
  return element
}
