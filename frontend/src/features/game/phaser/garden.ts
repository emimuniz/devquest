import { river } from './village'
import { canvas, painter, seeded, type Painter } from './pixels'
import { TILE, type WorldMap } from '../world/map'

const foliage = [
  ['#174548', '#226056', '#318455', '#58aa47', '#90c947', '#cce861'],
  ['#193e4a', '#1c5353', '#267061', '#359463', '#69b754', '#acd962'],
  ['#753853', '#ae4366', '#d85478', '#f58193', '#ffa9ab', '#ffdbc2'],
  ['#285341', '#437738', '#76a637', '#a5c938', '#d2de4a', '#fff079'],
]

// Touceiras irregulares com luz do alto à esquerda.
export function shrub(p: Painter, x: number, y: number, r: number, seed: number, palette = foliage[0]) {
  const random = seeded(seed)
  const [dark, shade, mid, leaf, light, sun] = palette
  p.ellipse(x, y, r, Math.floor(r * 0.65), dark)
  for (let i = 0; i < 13; i++) {
    const a = (i * Math.PI * 2) / 13
    const u = x + Math.round(Math.cos(a) * r * 0.78)
    const v = y + Math.round(Math.sin(a) * r * 0.51)
    const w = Math.round(r * (0.22 + 0.13 * random()))
    p.ellipse(u, v, w, w, dark)
    p.ellipse(u, v - 1, w - 1, w - 1, shade)
  }
  p.ellipse(x, y - 1, r - 1, Math.floor(r * 0.6), mid)
  for (let i = 0; i < r * 3; i++) {
    const u = Math.round((random() - 0.5) * 1.7 * r)
    const v = Math.round((random() - 0.6) * r * Math.sqrt(1 - (u / r) ** 2))
    const lit = v + u / 3 < -0.13 * r
    p.ellipse(x + u, y + v, 2 + (i % 2), 2, lit ? leaf : mid)
    p.rect(x + u - 1, y + v - 2, 3, 2, lit ? light : leaf)
    p.rect(x + u - 2, y + v, 2, 1, lit ? light : leaf)
    if (i % 3 === 0) p.rect(x + u, y + v - 2, 2, 1, lit ? sun : light)
  }
}

export function tree(p: Painter, type: number) {
  const colors = foliage[type]
  const bark = '#51313b'
  p.ellipse(27, 54, 10, 2, bark)
  p.rect(21, 27, 11, 28, bark)
  p.rect(23, 30, 6, 24, '#854335')
  p.rect(23, 43, 2, 10, '#bd7040')
  for (let i = 0; i < 10; i++) {
    p.rect(24 - i, 46 - i, 5, 3, bark)
    p.rect(28 + i, 44 - i, 4, 3, bark)
    p.px(25 - Math.floor(i / 2), 45 + i, '#c5804b')
  }
  if (type === 1) {
    for (let i = 0; i < 4; i++) {
      const r = 16 - i * 3
      const y = 41 - i * 10
      for (let j = r; j >= 0; j--) {
        const half = Math.floor(j * 0.95)
        p.rect(27 - half, y - r + j, half * 2 + 1, 5, colors[0])
        p.rect(27 - half, y - r + j, half * 2 + 1, 3, colors[2])
        p.rect(27 - half, y - r + j, half + 1, 2, colors[3])
        if (j % 4 === 0) p.rect(27 - half, y - r + j, half + 1, 1, colors[4])
      }
      for (let j = -r; j < r; j += 4) p.rect(27 + j, y, 2, 3, colors[1])
    }
    return
  }
  for (const [x, y, radius] of [
    [27, 30, 19],
    [15, 32, 12],
    [40, 30, 11],
    [27, 35, 11],
    [17, 21, 12],
    [35, 19, 12],
    [26, 13, 12],
  ]) {
    shrub(p, x, y, radius, x * y, colors)
  }
}

export function bookshelf(p: Painter) {
  p.rect(0, 0, 16, 26, '#482d38')
  for (const y of [1, 9, 17]) {
    for (let x = 1; x < 15; x += 2) {
      const h = 4 + ((x * y) % 3)
      p.rect(x, y + 6 - h, 2, h, ['#67aba5', '#d05b4e', '#e99e47', '#856bac', '#f1ca86'][(x + y) % 5])
      p.px(x, y + 4, '#fff1bd')
    }
    p.rect(0, y + 6, 16, 1, '#cb7f48')
  }
}

export function fountain(p: Painter, frame: number) {
  const stone = '#69647a'
  const marble = '#ffe4b5'
  const foam = '#e4ffff'
  for (const [y, r] of [
    [33, 24],
    [31, 23],
    [27, 12],
    [21, 7],
    [14, 14],
  ]) {
    p.ellipse(26, y, r, Math.ceil(r / 2), stone)
    p.ellipse(26, y - 2, r, Math.ceil(r / 2), '#cda592')
    p.ellipse(26, y - 4, r - 1, Math.ceil(r / 2), marble)
    if (r === 23 || r === 14) {
      p.ellipse(26, y - 4, r - 3, Math.floor(r / 2) - 1, '#2a96b6')
      p.ellipse(26, y - 3, r - 4, Math.floor(r / 2) - 2, '#5adce1')
    }
  }
  for (const i of [-1, 1]) {
    for (let j = 0; j < 17; j++) {
      const x = 26 + i * (11 + Math.floor(j / 3))
      p.rect(x, 13 + j, 3, 1, '#7de2f4')
      if ((j + frame) % 4) p.px(x + 1, 13 + j, foam)
    }
    p.ellipse(26 + 16 * i, 30, 4 + (frame % 2), 1, foam)
    p.rect(26 + i * (5 + frame), 7 - frame, 2, 2, foam)
  }
  p.ellipse(26, 10, 5, 2, foam)
  p.rect(24, 3, 5, 7, '#62d7f1')
  p.rect(25, 1 + (frame % 2), 2, 8, foam)
}

function flower(p: Painter, x: number, y: number, color: string) {
  p.rect(x, y, 1, 4, '#498648')
  p.rect(x - 2, y + 2, 2, 1, '#529848')
  p.rect(x - 1, y - 1, 3, 3, color)
  p.rect(x - 2, y, 5, 1, color)
  p.px(x, y, '#ffaf38')
}

export function lawn(world: WorldMap) {
  const { element, context } = canvas(world.width * 16, world.height * 16)
  const p = painter(context)
  const random = seeded(452)
  const rand = (n: number) => Math.floor(random() * n)
  p.rect(0, 0, element.width, element.height, '#9cd453')
  for (let i = 0; i < 500; i++) {
    const x = rand(element.width)
    const y = rand(element.height)
    p.ellipse(x, y, 6 + rand(24), 4 + rand(8), ['#92ca50', '#aadc57', '#88c453'][i % 3])
  }
  for (let i = 0; i < 3400; i++) {
    const x = rand(element.width)
    const y = rand(element.height)
    const color = i % 3 ? '#72b649' : '#cce964'
    p.rect(x, y, 2, 1, color)
    if (i % 2) p.px(x + 2, y - 1, color)
    if (i % 5 === 0) p.rect(x - 1, y - 1, 1, 2, color)
    if (i % 27 === 0) flower(p, x, y, i % 4 ? '#ffffc1' : '#ff9c75')
  }

  // Pavimento contínuo, com bordas de terra e pequenas pedras irregulares.
  for (const layer of [0, 1, 2]) {
    world.ground.forEach((row, j) =>
      row.forEach((tile, i) => {
        if (tile !== TILE.PATH) return
        const x = i * 16
        const y = j * 16
        if (layer < 2) {
          const color = layer ? '#f8cd83' : '#d99459'
          p.rect(x, y, 16, 16, color)
          for (let a = 0; a < 16; a += 3) {
            const edge = 4 - layer * 2 + rand(2)
            p.rect(x + a, y - edge, 3, 16 + edge * 2, color)
            p.rect(x - edge, y + a, 16 + edge * 2, 3, color)
          }
        } else {
          for (let k = 0; k < 5; k++) {
            const u = x + rand(15)
            const v = y + rand(15)
            p.rect(u, v, 1 + rand(3), 1, '#e6ad65')
            if (!k) {
              p.rect(u - 1, v - 2, 6, 3, '#eab86e')
              p.rect(u, v - 2, 4, 2, '#ffde99')
            }
          }
        }
      }),
    )
  }

  world.tiles.forEach((row, j) =>
    row.forEach((tile, i) => {
      const x = i * 16 + 8
      const y = j * 16 + 14
      if (tile === TILE.TREE || tile === TILE.BUSH) {
        p.ellipse(x + 4, y - 1, tile === TILE.TREE ? 22 : 11, 6, '#25574248')
      }
      if (tile === TILE.FLOWERS || tile === TILE.BUSH) {
        for (let k = 0; k < 16; k++)
          flower(p, x + rand(24) - 12, y - rand(12) + 3, ['#ff5b63', '#ffdc3d', '#fff8db', '#eb85d0'][rand(4)])
      }
    }),
  )
  if (world.id === 'vila') {
    river(p, world)
    return element
  }
  for (const [x, y, length] of [
    [33, 151, 5],
    [410, 151, 5],
    [157, 287, 6],
    [274, 287, 6],
    [210, 99, 8],
  ]) {
    for (const dy of [1, 6]) {
      p.rect(x, y + dy, length * 11, 4, '#7b4230')
      p.rect(x, y + dy, length * 11, 2, '#efaa5b')
    }
    for (let j = 0; j <= length; j++) {
      const u = x + j * 11
      p.rect(u, y - 3, 5, 15, '#773e34')
      p.rect(u + 1, y - 4, 3, 14, '#cc7240')
      p.rect(u + 1, y - 4, 3, 3, '#ffda81')
    }
  }
  // Bandeirolas sobre o jardim, entre os dois prédios.
  const flags = ['#ef5347', '#f8bf38', '#39889d', '#f47284']
  for (let i = 0; i <= 128; i++) {
    const y = 52 + Math.round(20 * Math.sin((i * Math.PI) / 128))
    p.px(i + 192, y, '#5e3a35')
    const dx = Math.abs((i % 12) - 6)
    const h = 9 - dx * 2
    if (h > 0) {
      p.rect(i + 192, y + 1, 1, h, flags[Math.floor(i / 12) % 4])
      p.px(i + 192, y + 1, '#ffe8ae')
    }
  }
  return element
}
