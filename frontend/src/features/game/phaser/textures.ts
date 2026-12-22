import { duck } from './village'
import { canvas, painter, outline, seeded, type Painter } from './pixels'
import { tree, shrub, bookshelf, fountain } from './garden'

/**
 * Arte pixelada desenhada por código, original. Para trocar por arte desenhada à mão, basta
 * registrar as mesmas chaves de textura a partir de imagens (ver registerArt na cena).
 */
export const TILE_SIZE = 16
/** Índices do tileset de chão. */
export const GROUND = { GRASS: [0, 1, 2], PATH: 3, FLOOR: 4, WALL: 5, WALL_TOP: 6, VOID: 7, RUG: 8 } as const
const GROUND_COUNT = 9

const OUTLINE = '#38253c'

const C = {
  grass: '#7fbf5f',
  grassDark: '#62a24c',
  grassLight: '#9bd172',
  grassDeep: '#4f8a3e',
  path: '#ead6ac',
  pathEdge: '#cfb184',
  pathDot: '#dcc296',
  water: '#46cad9',
  waterLight: '#8fd3f2',
  waterDeep: '#46cad9',
  foam: '#e8f8ff',
  leaf: '#4c9a52',
  leafDark: '#357843',
  leafLight: '#78c062',
  trunk: '#7a4f2e',
  wood: '#a8774c',
  woodDark: '#7d5534',
  woodLight: '#c79664',
  roofRedLight: '#dd7d55',
  timber: '#8a5a3a',
  windowGlow: '#fff1c4',
  floor: '#c99a64',
  floorLine: '#b0844f',
  floorLight: '#d8ac76',
  wall: '#efe0c2',
  wainscot: '#9b6b45',
  wainscotDark: '#7d5436',
  wallTop: '#6b4a3a',
  void: '#152738',
  rug: '#386773',
  rugLight: '#58938e',
  chalk: '#2f5d47',
  chalkLine: '#e9f3ea',
  screen: '#1e2733',
  code1: '#7ee787',
  code2: '#79c0ff',
  code3: '#ffa657',
  pot: '#b8613f',
  metal: '#4b4f5c',
  lantern: '#ffd27a',
  petal: ['#f28b8b', '#f5d066', '#ffffff', '#c39bf0'],
}

/** Escolha estável por posição (variação da grama, tipo de árvore...). */
export function variant(x: number, y: number, count: number) {
  return Math.abs((x * 73856093) ^ (y * 19349663)) % count
}

// ---------------------------------------------------------------- chão

function grass(p: Painter, seed: number) {
  p.rect(0, 0, 16, 16, C.grass)
  const random = seeded(seed)
  for (let i = 0; i < 9; i++) {
    const x = Math.floor(random() * 15)
    const y = Math.floor(random() * 14) + 1
    p.px(x, y, C.grassDark)
    p.px(x + 1, y - 1, C.grassDark)
    if (i % 3 === 0) p.px(x, y - 1, C.grassLight)
  }
}

const GROUND_DRAW: ((p: Painter) => void)[] = [
  (p) => grass(p, 3),
  (p) => grass(p, 17),
  (p) => {
    grass(p, 29)
    p.px(4, 5, C.petal[2])
    p.px(11, 10, C.petal[1])
  },
  (p) => {
    p.rect(0, 0, 16, 16, C.path)
    const random = seeded(41)
    for (let i = 0; i < 10; i++) p.px(Math.floor(random() * 16), Math.floor(random() * 16), C.pathDot)
    p.px(3, 12, C.pathEdge)
    p.px(12, 4, C.pathEdge)
  },
  (p) => {
    p.rect(0, 0, 16, 16, C.floor)
    for (const y of [0, 4, 8, 12]) {
      p.rect(0, y + 3, 16, 1, C.floorLine)
      p.rect(0, y, 16, 1, C.floorLight)
    }
    p.rect(5, 0, 1, 3, C.floorLine)
    p.rect(12, 4, 1, 3, C.floorLine)
    p.rect(2, 8, 1, 3, C.floorLine)
    p.rect(9, 12, 1, 3, C.floorLine)
  },
  (p) => {
    p.rect(0, 0, 16, 16, C.wall)
    p.rect(0, 9, 16, 7, C.wainscot)
    p.rect(0, 9, 16, 1, C.woodLight)
    for (const x of [1, 6, 11]) p.rect(x, 11, 4, 4, C.wainscotDark)
    p.rect(0, 15, 16, 1, C.wainscotDark)
  },
  (p) => {
    p.rect(0, 0, 16, 16, C.wall)
    p.rect(0, 0, 16, 4, C.wallTop)
    p.rect(0, 4, 16, 1, C.woodDark)
  },
  (p) => p.rect(0, 0, 16, 16, C.void),
  (p) => {
    p.rect(0, 0, 16, 16, C.rug)
    for (let y = 1; y < 16; y += 4) for (let x = (y % 8) - 1; x < 16; x += 8) p.rect(x, y, 2, 2, C.rugLight)
  },
]

export function createGroundTileset(): HTMLCanvasElement {
  const { element, context } = canvas(TILE_SIZE * GROUND_COUNT, TILE_SIZE)
  GROUND_DRAW.forEach((draw, index) => draw(painter(context, index * TILE_SIZE, 0)))
  return element
}

// ---------------------------------------------------------------- objetos

type Art = {
  key: string
  width: number
  height: number
  frames?: number
  draw: (p: Painter, frame: number) => void
  outlined?: boolean
}

const PROPS: Art[] = [
  { key: 'duck', width: 22, height: 17, draw: duck },
  {
    key: 'spark',
    width: 7,
    height: 7,
    draw: (p) => {
      p.rect(0, 3, 7, 1, '#ffdf4a')
      p.rect(3, 0, 1, 7, '#ffdf4a')
      p.rect(2, 2, 3, 3, '#fffbb7')
    },
  },
  ...(['oak', 'pine', 'bloom', 'lime'] as const).map((kind, i) => ({
    key: kind,
    width: 54,
    height: 58,
    draw: (p: Painter) => tree(p, i),
  })),
  { key: 'bush', width: 22, height: 17, draw: (p) => shrub(p, 11, 10, 9, 67) },
  ...['pi', 'gold'].map((key) => ({
    key,
    width: 14,
    height: 14,
    outlined: true,
    draw(p: Painter) {
      const shell = key === 'gold' ? '#ffb638' : '#56ddd5'
      p.rect(6, 2, 2, 4, OUTLINE)
      p.rect(6, 1, 2, 2, shell)
      p.px(6, 1, '#fffdb3')
      p.rect(1, 7, 12, 3, shell)
      p.rect(2, 5, 10, 6, shell)
      p.rect(3, 4, 8, 8, shell)
      p.rect(3, 10, 8, 2, key === 'gold' ? '#ce6329' : '#3b92ac')
      p.rect(3, 6, 8, 5, '#21364a')
      p.rect(4, 4, 5, 1, '#fffde2')
      p.rect(5, 7, 1, 2, '#e2ffff')
      p.rect(8, 7, 1, 2, '#e2ffff')
      p.rect(6, 9, 2, 1, shell)
      p.rect(6, 12, 2, 1, '#ff744a')
    },
  })),
  {
    key: 'petal',
    width: 4,
    height: 3,
    draw: (p) => {
      p.rect(0, 1, 3, 2, '#ff96a3')
      p.rect(1, 0, 3, 2, '#ffd0c1')
    },
  },
  { key: 'shelf', width: 16, height: 26, draw: bookshelf },
  { key: 'fountain', width: 52, height: 48, frames: 4, draw: fountain },
  {
    key: 'lamp',
    width: 16,
    height: 32,
    outlined: true,
    draw: (p) => {
      p.rect(7, 10, 2, 20, C.metal)
      p.rect(5, 29, 6, 2, C.metal)
      p.rect(4, 3, 8, 8, C.metal)
      p.rect(5, 4, 6, 6, C.lantern)
      p.rect(6, 5, 2, 3, C.windowGlow)
      p.rect(3, 2, 10, 2, C.metal)
      p.rect(7, 0, 2, 2, C.metal)
    },
  },
  {
    key: 'bench',
    width: 16,
    height: 16,
    outlined: true,
    draw: (p) => {
      p.rect(1, 3, 14, 3, C.wood)
      p.rect(1, 3, 14, 1, C.woodLight)
      p.rect(1, 8, 14, 3, C.wood)
      p.rect(1, 8, 14, 1, C.woodLight)
      p.rect(2, 6, 1, 2, C.woodDark)
      p.rect(13, 6, 1, 2, C.woodDark)
      p.rect(2, 11, 2, 4, C.woodDark)
      p.rect(12, 11, 2, 4, C.woodDark)
    },
  },
  {
    key: 'flowers',
    width: 16,
    height: 16,
    draw: (p) => {
      for (const [x, y, c] of [
        [3, 4, 0],
        [10, 3, 1],
        [6, 9, 2],
        [12, 10, 3],
        [2, 12, 1],
        [8, 13, 0],
      ] as const) {
        p.rect(x, y + 2, 1, 2, C.grassDeep)
        p.px(x - 1, y, C.petal[c])
        p.px(x + 1, y, C.petal[c])
        p.px(x, y - 1, C.petal[c])
        p.px(x, y + 1, C.petal[c])
        p.px(x, y, C.petal[1])
      }
    },
  },
  {
    key: 'sign',
    width: 16,
    height: 20,
    outlined: true,
    draw: (p) => {
      p.rect(7, 9, 2, 10, C.trunk)
      p.rect(1, 2, 14, 8, C.wood)
      p.rect(1, 2, 14, 1, C.woodLight)
      p.rect(3, 4, 10, 1, C.woodDark)
      p.rect(3, 6, 7, 1, C.woodDark)
    },
  },
  {
    key: 'water',
    width: 16,
    height: 16,
    frames: 3,
    draw: (p, frame) => {
      p.rect(0, 0, 16, 16, C.water)
      p.rect(0, 12, 16, 4, C.waterDeep)
      const shift = frame * 5
      for (const [x, y] of [
        [2, 3],
        [9, 7],
        [4, 11],
      ] as const) {
        p.rect((x + shift) % 14, y, 3, 1, C.waterLight)
      }
      p.px((7 + frame * 4) % 15, 2, C.foam)
    },
  },
  {
    key: 'desk',
    width: 16,
    height: 20,
    outlined: true,
    draw: (p) => {
      p.rect(0, 9, 16, 4, C.wood)
      p.rect(0, 9, 16, 1, C.woodLight)
      p.rect(1, 13, 2, 6, C.woodDark)
      p.rect(13, 13, 2, 6, C.woodDark)
      p.rect(3, 1, 10, 8, C.metal)
      p.rect(4, 2, 8, 6, C.screen)
      p.rect(5, 3, 4, 1, C.code1)
      p.rect(6, 5, 5, 1, C.code2)
      p.rect(5, 6, 3, 1, C.code3)
      p.rect(7, 9, 2, 1, C.metal)
      p.rect(3, 11, 9, 2, '#35293d')
      p.rect(4, 11, 7, 1, '#f2c588')
      p.rect(13, 11, 2, 1, '#ffe3a2')
    },
  },
  {
    key: 'board',
    width: 16,
    height: 16,
    draw: (p) => {
      p.rect(0, 2, 16, 11, C.woodDark)
      p.rect(0, 3, 16, 9, C.chalk)
      p.rect(2, 5, 9, 1, C.chalkLine)
      p.rect(3, 8, 6, 1, C.chalkLine)
      p.rect(11, 8, 2, 1, C.chalkLine)
      p.rect(0, 12, 16, 1, C.woodLight)
    },
  },
  {
    key: 'window',
    width: 16,
    height: 16,
    draw: (p) => {
      p.rect(2, 1, 12, 9, C.timber)
      p.rect(3, 2, 10, 7, '#a9dcf5')
      p.rect(3, 6, 10, 3, '#d4effa')
      p.rect(4, 3, 3, 1, '#ffffff')
      p.rect(7, 2, 2, 7, C.timber)
      p.rect(1, 9, 14, 2, C.woodLight)
    },
  },
  {
    key: 'plant',
    width: 16,
    height: 24,
    outlined: true,
    draw: (p) => {
      p.rect(4, 15, 8, 8, C.pot)
      p.rect(4, 15, 8, 1, C.roofRedLight)
      p.ellipse(8, 9, 6, 6, C.leafDark)
      p.ellipse(7, 8, 5, 5, C.leaf)
      p.rect(4, 5, 2, 2, C.leafLight)
      p.rect(9, 3, 2, 3, C.leafLight)
    },
  },
]

/** Brilho radial (lampiões, janelas) e partículas de pólen. */
function glow(size: number, color: string) {
  const { element, context } = canvas(size, size)
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, color)
  gradient.addColorStop(1, 'rgba(255, 210, 120, 0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, size, size)
  return element
}

function shadow() {
  const { element, context } = canvas(16, 6)
  painter(context).ellipse(8, 3, 7, 2, 'rgba(43, 33, 64, 0.28)')
  return element
}

export type GeneratedArt = { key: string; canvas: HTMLCanvasElement; frameWidth?: number; frames?: number }

export function createPropArt(): GeneratedArt[] {
  const art = PROPS.map(({ key, width, height, frames = 1, draw, outlined }) => {
    const { element, context } = canvas(width * frames, height)
    for (let frame = 0; frame < frames; frame++) {
      draw(painter(context, frame * width, 0), frame)
      if (outlined) outline(context, frame * width, 0, width, height, OUTLINE)
    }
    return { key, canvas: element, frameWidth: frames > 1 ? width : undefined, frames }
  })
  art.push({ key: 'glow', canvas: glow(48, 'rgba(255, 214, 130, 0.55)'), frames: 1, frameWidth: undefined })
  art.push({ key: 'mote', canvas: glow(6, 'rgba(255, 246, 200, 0.95)'), frames: 1, frameWidth: undefined })
  art.push({ key: 'shadow', canvas: shadow(), frames: 1, frameWidth: undefined })
  return art
}
