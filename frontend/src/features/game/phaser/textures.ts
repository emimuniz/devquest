import type { Building, CharacterLook } from '../world/map'

/**
 * Arte provisória desenhada por código, original. Para trocar por arte desenhada à mão, basta
 * registrar as mesmas chaves de textura a partir de imagens (ver registerArt na cena).
 */
export const TILE_SIZE = 16
export const CHARACTER_WIDTH = 16
export const CHARACTER_HEIGHT = 24

/** Quadros dos personagens: [parado, passo 1, passo 2] por direção. */
export const CHARACTER_FRAMES = { down: [0, 1, 2], up: [3, 4, 5], side: [6, 7, 8] } as const

/** Índices do tileset de chão. */
export const GROUND = { GRASS: [0, 1, 2], PATH: 3, FLOOR: 4, WALL: 5, WALL_TOP: 6, VOID: 7, RUG: 8 } as const
const GROUND_COUNT = 9

const OUTLINE = '#2b2238'

const C = {
  grass: '#7fbf5f',
  grassDark: '#62a24c',
  grassLight: '#9bd172',
  grassDeep: '#4f8a3e',
  path: '#ead6ac',
  pathEdge: '#cfb184',
  pathDot: '#dcc296',
  water: '#4aa3d8',
  waterLight: '#8fd3f2',
  waterDeep: '#3184bb',
  foam: '#e8f8ff',
  stone: '#b9b2a8',
  stoneDark: '#8f877e',
  leaf: '#4c9a52',
  leafDark: '#357843',
  leafLight: '#78c062',
  leafShine: '#a5dc7c',
  trunk: '#7a4f2e',
  trunkDark: '#563420',
  wood: '#a8774c',
  woodDark: '#7d5534',
  woodLight: '#c79664',
  roofRed: '#c4583c',
  roofRedDark: '#923f2b',
  roofRedLight: '#dd7d55',
  roofTeal: '#3f8590',
  roofTealDark: '#2c626b',
  roofTealLight: '#5fa7ad',
  facade: '#f3e4c6',
  facadeShade: '#dcc59c',
  timber: '#8a5a3a',
  windowLit: '#ffd98a',
  windowGlow: '#fff1c4',
  door: '#7a4a2a',
  doorDark: '#5b3520',
  brass: '#e8c060',
  floor: '#c99a64',
  floorLine: '#b0844f',
  floorLight: '#d8ac76',
  wall: '#efe0c2',
  wainscot: '#9b6b45',
  wainscotDark: '#7d5436',
  wallTop: '#6b4a3a',
  void: '#241b2e',
  rug: '#9c4f5c',
  rugLight: '#c0717a',
  rugBorder: '#e7c27a',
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

type Painter = {
  rect: (x: number, y: number, w: number, h: number, color: string) => void
  px: (x: number, y: number, color: string) => void
  ellipse: (cx: number, cy: number, rx: number, ry: number, color: string) => void
}

function canvas(width: number, height: number) {
  const element = document.createElement('canvas')
  element.width = width
  element.height = height
  const context = element.getContext('2d')
  if (!context) throw new Error('Canvas 2D indisponível')
  context.imageSmoothingEnabled = false
  return { element, context }
}

function painter(context: CanvasRenderingContext2D, ox = 0, oy = 0): Painter {
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    context.fillStyle = color
    context.fillRect(ox + x, oy + y, w, h)
  }
  return {
    rect,
    px: (x, y, color) => rect(x, y, 1, 1, color),
    ellipse: (cx, cy, rx, ry, color) => {
      for (let y = -ry; y <= ry; y++) {
        const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))))
        rect(cx - half, cy + y, half * 2 + 1, 1, color)
      }
    },
  }
}

/** Contorno de 1 pixel em volta do que foi desenhado numa região. */
function outline(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const image = context.getImageData(x, y, w, h)
  const { data } = image
  const opaque = (px: number, py: number) => px >= 0 && py >= 0 && px < w && py < h && data[(py * w + px) * 4 + 3] > 0
  const edges: [number, number][] = []
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      if (!opaque(px, py) && (opaque(px - 1, py) || opaque(px + 1, py) || opaque(px, py - 1) || opaque(px, py + 1))) {
        edges.push([px, py])
      }
    }
  }
  context.fillStyle = OUTLINE
  for (const [px, py] of edges) context.fillRect(x + px, y + py, 1, 1)
}

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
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

type Art = { key: string; width: number; height: number; frames?: number; draw: (p: Painter, frame: number) => void; outlined?: boolean }

const PROPS: Art[] = [
  {
    key: 'tree-round',
    width: 32,
    height: 40,
    outlined: true,
    draw: (p) => {
      p.rect(13, 28, 6, 11, C.trunk)
      p.rect(13, 28, 2, 11, C.trunkDark)
      p.rect(11, 37, 10, 2, C.trunk)
      p.ellipse(16, 15, 13, 12, C.leafDark)
      p.ellipse(15, 13, 12, 10, C.leaf)
      p.ellipse(11, 9, 6, 4, C.leafLight)
      p.ellipse(20, 17, 5, 3, C.leafLight)
      p.rect(9, 7, 3, 2, C.leafShine)
      p.rect(19, 14, 2, 1, C.leafShine)
      p.ellipse(16, 24, 10, 3, C.leafDark)
    },
  },
  {
    key: 'tree-tall',
    width: 32,
    height: 40,
    outlined: true,
    draw: (p) => {
      p.rect(14, 30, 4, 9, C.trunk)
      p.rect(14, 30, 1, 9, C.trunkDark)
      for (const [y, rx] of [
        [26, 11],
        [19, 9],
        [12, 7],
        [6, 4],
      ] as const) {
        p.ellipse(16, y, rx, 5, C.leafDark)
        p.ellipse(15, y - 1, rx - 1, 4, C.leaf)
        p.rect(16 - rx + 3, y - 3, 3, 1, C.leafLight)
      }
      p.rect(15, 1, 2, 2, C.leafLight)
    },
  },
  {
    key: 'bush',
    width: 16,
    height: 16,
    outlined: true,
    draw: (p) => {
      p.ellipse(8, 10, 7, 5, C.leafDark)
      p.ellipse(7, 9, 6, 4, C.leaf)
      p.rect(4, 7, 3, 1, C.leafLight)
      p.px(10, 9, C.petal[0])
      p.px(5, 11, C.petal[0])
      p.px(12, 11, C.petal[0])
    },
  },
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
      if (outlined) outline(context, frame * width, 0, width, height)
    }
    return { key, canvas: element, frameWidth: frames > 1 ? width : undefined, frames }
  })
  art.push({ key: 'glow', canvas: glow(48, 'rgba(255, 214, 130, 0.55)'), frames: 1, frameWidth: undefined })
  art.push({ key: 'mote', canvas: glow(6, 'rgba(255, 246, 200, 0.95)'), frames: 1, frameWidth: undefined })
  art.push({ key: 'shadow', canvas: shadow(), frames: 1, frameWidth: undefined })
  return art
}

// ---------------------------------------------------------------- prédios

/** Fachada vista de frente: telhado de telhas, paredes claras com madeira, janelas acesas e porta. */
export function createBuildingCanvas(building: Building): HTMLCanvasElement {
  const width = building.width * TILE_SIZE
  const height = building.height * TILE_SIZE
  const { element, context } = canvas(width + 4, height + 2)
  const p = painter(context, 2, 0)
  const roof =
    building.style === 'school'
      ? { base: C.roofRed, dark: C.roofRedDark, light: C.roofRedLight }
      : { base: C.roofTeal, dark: C.roofTealDark, light: C.roofTealLight }
  const roofHeight = Math.round(height * 0.5)

  // Parede
  p.rect(0, roofHeight - 2, width, height - roofHeight + 2, C.facade)
  p.rect(0, height - 4, width, 4, C.facadeShade)
  for (let x = 0; x < width; x += 24) p.rect(x, roofHeight, 2, height - roofHeight, C.timber)
  p.rect(width - 2, roofHeight, 2, height - roofHeight, C.timber)
  p.rect(0, roofHeight + 1, width, 2, C.timber)

  // Telhado com fileiras de telhas e beiral
  const eave = painter(context, 0, 0)
  eave.rect(0, roofHeight - 4, width + 4, 4, roof.dark)
  for (let y = 2; y < roofHeight - 4; y += 4) {
    const inset = Math.max(0, Math.round((roofHeight - 4 - y) / 6))
    p.rect(inset, y, width - inset * 2, 4, roof.base)
    p.rect(inset, y + 3, width - inset * 2, 1, roof.dark)
    for (let x = inset + ((y / 4) % 2) * 3; x < width - inset; x += 6) p.rect(x, y, 1, 3, roof.dark)
  }
  p.rect(4, 0, width - 8, 3, roof.light)

  // Janelas acesas, evitando as colunas de porta
  const doorColumns = new Set(building.doors.map((d) => d.x - building.x))
  const windowY = roofHeight + 6
  for (let column = 0; column < building.width; column++) {
    if (doorColumns.has(column) || column % 2 === 0) continue
    const x = column * TILE_SIZE + 2
    p.rect(x - 1, windowY - 1, 14, 12, C.timber)
    p.rect(x, windowY, 12, 10, C.windowLit)
    p.rect(x, windowY, 12, 3, C.windowGlow)
    p.rect(x + 5, windowY, 2, 10, C.timber)
    p.rect(x, windowY + 4, 12, 1, C.timber)
    p.rect(x - 2, windowY + 10, 16, 2, C.woodDark)
  }

  for (const door of building.doors) {
    const x = (door.x - building.x) * TILE_SIZE
    p.rect(x, height - 22, 16, 22, C.timber)
    p.rect(x + 2, height - 20, 12, 20, C.door)
    p.rect(x + 2, height - 20, 12, 2, C.doorDark)
    p.rect(x + 7, height - 18, 1, 18, C.doorDark)
    p.px(x + 11, height - 9, C.brass)
    p.rect(x - 2, height - 28, 20, 5, C.wood)
    p.rect(x, height - 26, 16, 1, C.woodDark)
  }

  if (building.style === 'lab') {
    // Em obras: porta fechada com fita de isolamento.
    const x = Math.floor(building.width / 2) * TILE_SIZE
    p.rect(x + 2, height - 20, 12, 20, C.door)
    for (let i = 0; i < 16; i += 4) {
      p.rect(x + i, height - 14, 2, 3, '#f2c94c')
      p.rect(x + i + 2, height - 14, 2, 3, '#2b2238')
    }
  }
  return element
}

// ---------------------------------------------------------------- personagens

type Direction = 'down' | 'up' | 'side'

function drawCharacter(p: Painter, look: CharacterLook, direction: Direction, step: 0 | 1 | 2) {
  const leftLift = step === 1 ? 1 : 0
  const rightLift = step === 2 ? 1 : 0
  const arm = step === 0 ? 0 : step === 1 ? -1 : 1
  const shoe = '#3a2f3f'
  const blush = '#f0a2a2'

  if (direction === 'side') {
    p.rect(6, 19 - leftLift, 2, 3, look.pants)
    p.rect(8, 19 - rightLift, 2, 3, look.pants)
    p.rect(6, 22 - leftLift, 3, 1, shoe)
    p.rect(8, 22 - rightLift, 3, 1, shoe)
    p.rect(5, 12, 6, 8, look.shirt)
    p.rect(7, 13 + arm, 2, 5, look.shirt)
    p.rect(7, 17 + arm, 2, 1, look.skin)
    p.ellipse(8, 7, 5, 5, look.skin)
    p.rect(3, 2, 7, 6, look.hair)
    p.ellipse(7, 4, 5, 3, look.hair)
    p.rect(3, 7, 3, 4, look.hair)
    p.rect(10, 7, 1, 2, '#2b2238')
    p.px(10, 7, '#ffffff')
    p.px(11, 10, blush)
    return
  }

  p.rect(5, 19 - leftLift, 3, 3, look.pants)
  p.rect(8, 19 - rightLift, 3, 3, look.pants)
  p.rect(5, 22 - leftLift, 3, 1, shoe)
  p.rect(8, 22 - rightLift, 3, 1, shoe)
  p.rect(4, 12, 8, 8, look.shirt)
  p.rect(3, 13 + arm, 1, 5, look.shirt)
  p.rect(12, 13 - arm, 1, 5, look.shirt)
  p.px(3, 18 + arm, look.skin)
  p.px(12, 18 - arm, look.skin)
  p.ellipse(8, 7, 5, 5, look.skin)

  if (direction === 'up') {
    p.ellipse(8, 6, 5, 5, look.hair)
    p.rect(3, 6, 10, 5, look.hair)
    return
  }

  p.ellipse(8, 4, 5, 3, look.hair)
  p.rect(3, 3, 2, 7, look.hair)
  p.rect(11, 3, 2, 7, look.hair)
  p.rect(5, 5, 6, 1, look.hair)
  p.rect(6, 8, 1, 2, '#2b2238')
  p.rect(9, 8, 1, 2, '#2b2238')
  p.px(6, 8, '#ffffff')
  p.px(9, 8, '#ffffff')
  p.px(5, 10, blush)
  p.px(10, 10, blush)
  p.px(4, 13, look.shirt)
  p.rect(7, 12, 2, 1, '#ffffff')
}

/** 9 quadros: baixo, cima e lado (virado para a direita), cada um parado e com dois passos. */
export function createCharacterCanvas(look: CharacterLook): HTMLCanvasElement {
  const { element, context } = canvas(CHARACTER_WIDTH * 9, CHARACTER_HEIGHT)
  const directions: Direction[] = ['down', 'up', 'side']
  directions.forEach((direction, d) => {
    ;([0, 1, 2] as const).forEach((step) => {
      const frame = d * 3 + step
      drawCharacter(painter(context, frame * CHARACTER_WIDTH, 0), look, direction, step)
      outline(context, frame * CHARACTER_WIDTH, 0, CHARACTER_WIDTH, CHARACTER_HEIGHT)
    })
  })
  return element
}

/** Rosto para o retrato no diálogo (recorte da cabeça, de frente). */
export function createPortraitDataUrl(look: CharacterLook): string | undefined {
  try {
    const { element, context } = canvas(CHARACTER_WIDTH, 14)
    drawCharacter(painter(context), look, 'down', 0)
    outline(context, 0, 0, CHARACTER_WIDTH, 14)
    return element.toDataURL()
  } catch {
    // Sem canvas (por exemplo, em testes): o diálogo aparece sem retrato.
    return undefined
  }
}
