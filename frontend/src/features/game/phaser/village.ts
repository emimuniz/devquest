import type Phaser from 'phaser'
import { TILE, type WorldMap } from '../world/map'
import { seeded, type Painter } from './pixels'

const dark = '#512e3e'
const gold = '#ffbd46'
const cream = '#fff1bb'
export const shops = {
  atelie: ['#43284e', '#783479', '#ae53aa', '#d778cc', '#ffb8e5'],
  pomar: ['#1c4542', '#226254', '#358758', '#6ab945', '#dcf268'],
  correio: ['#842739', '#b84232', '#e4702d', '#ffa435', '#ffda69'],
}
type Shop = keyof typeof shops

/** A mesma insígnia aparece na fachada e na parede da oficina. */
export function emblem(p: Painter, id: Shop, x: number, y: number) {
  const { rect, ellipse } = p
  if (id === 'pomar') {
    for (const dx of [-4, 4]) {
      ellipse(x + dx, y + 3, 7, 9, dark)
      ellipse(x + dx, y + 3, 6, 8, '#d63042')
      ellipse(x + dx - 1, y + 1, 5, 6, '#ff5541')
    }
    rect(x - 7, y - 2, 3, 3, cream)
    rect(x - 1, y - 11, 2, 8, dark)
    ellipse(x + 5, y - 8, 5, 3, '#408446')
    rect(x + 3, y - 10, 7, 2, '#ace552')
  } else if (id === 'correio') {
    rect(x - 13, y - 9, 26, 19, dark)
    rect(x - 11, y - 7, 22, 15, cream)
    for (let i = 0; i < 10; i++)
      for (const sign of [-1, 1]) {
        rect(x + sign * i - 1, y + 1 - Math.floor(i * 0.8), 2, 2, '#a45339')
      }
    ellipse(x, y + 2, 4, 4, '#b12b3d')
    ellipse(x, y + 1, 3, 3, '#f4493f')
    rect(x - 1, y, 2, 2, gold)
  } else {
    ellipse(x, y, 12, 10, dark)
    ellipse(x, y, 11, 9, cream)
    ellipse(x + 8, y + 6, 5, 5, shops.atelie[0])
    for (const [i, color] of ['#ea4064', '#fc8625', '#31ba80', '#4b94df', '#af51c9'].entries()) {
      const a = 2.2 + i * 0.86
      ellipse(x + Math.round(8 * Math.cos(a)), y + Math.round(6 * Math.sin(a)), 2, 2, color)
    }
  }
}

export function river(p: Painter, world: WorldMap) {
  const { rect, ellipse, px } = p
  const random = seeded(671)
  const rand = (n: number) => Math.floor(random() * n)
  const top = world.tiles.findIndex((row) => row.includes(TILE.WATER))
  const banks = world.tiles.filter((row) => row.includes(TILE.WATER)).length * 16
  const y = top * 16
  const w = world.width * 16
  rect(0, y, w, banks, '#2b9fb7')
  for (const [i, c] of ['#774043', '#c3854c', '#f9db72', '#87e1b4', '#52cca9', '#29b3b9'].entries()) {
    const size = (6 - i) * 3
    for (let x = 0; x < w; x += 4) {
      const d = Math.round(Math.sin(x / 13) * 2) + rand(2)
      rect(x, y + i * 3 - 3 + d, 4, size, c)
      rect(x, y + banks - 15, 4, size - d, c)
    }
  }
  for (let i = 0; i < 250; i++) {
    const x = rand(w),
      v = y + 9 + rand(banks - 18)
    rect(x, v, rand(8) + 2, 1, i % 4 ? '#62d5d2' : '#e3f9cf')
    if (i % 4 === 0) px(x - 2, v + 1, cream)
  }
  for (const x of [28, 52, 150, 212, 231, 305, 370, 406, 480, 518]) {
    const v = y + (x % 3 ? 10 : banks - 12)
    for (const dx of [-6, 4]) {
      ellipse(x + dx, v + 2, 6, 3, '#207578')
      ellipse(x + dx, v, 6, 3, '#63af4a')
      rect(x + dx - 4, v - 2, 6, 1, '#c8ec68')
    }
    ellipse(x, v - 3, 4, 2, '#ff82a0')
    rect(x - 2, v - 6, 4, 4, '#ffefb0')
    rect(x - 1, v - 4, 2, 2, gold)
  }
  // Os vãos entre as margens coincidem com as casas transitáveis.
  world.tiles[top].forEach((t, i, row) => {
    if (t !== TILE.PATH || row[i - 1] !== TILE.WATER) return
    const x = i * 16
    const span = (row.indexOf(TILE.WATER, i) - i) * 16
    rect(x - 2, y - 5, span + 4, banks + 10, dark)
    for (let v = y - 5; v < y + banks + 4; v += 5) {
      rect(x, v, span, 4, '#c26c3d')
      rect(x + 2, v, span - 4, 2, '#eea555')
      rect(x + rand(20) + 6, v, 8, 1, cream)
      for (const dx of [6, span - 7]) px(x + dx, v + 1, dark)
    }
    for (const dx of [0, span - 3]) {
      rect(x + dx, y - 10, 4, banks + 12, dark)
      rect(x + dx, y - 10, 2, banks + 10, '#f5a446')
      for (let j = 0; j <= banks; j += 16) {
        rect(x + dx - 2, y + j - 10, 8, 13, dark)
        rect(x + dx, y + j - 9, 4, 10, '#b35e37')
        rect(x + dx - 1, y + j - 10, 6, 4, gold)
        rect(x + dx, y + j - 10, 4, 2, cream)
      }
    }
  })
}

export function duck({ ellipse, rect, px }: Painter) {
  ellipse(10, 14, 10, 2, '#207495')
  rect(1, 15, 14, 1, '#91f6ec')
  ellipse(8, 10, 7, 4, '#fff9db')
  ellipse(7, 11, 4, 2, '#f4ca87')
  rect(1, 6, 3, 3, cream)
  ellipse(14, 6, 4, 5, cream)
  ellipse(14, 5, 4, 4, '#fffef5')
  rect(17, 6, 4, 2, '#ff882e')
  px(15, 4, dark)
  rect(12, 7, 2, 1, '#ffad78')
}

export function animateRiver(scene: Phaser.Scene, world: WorldMap) {
  const y = world.tiles.findIndex((row) => row.includes(TILE.WATER)) * 16 + 24
  for (const [i, x] of [163, 342, 370].entries()) {
    const bird = scene.add
      .image(x, y + (i === 1 ? 7 : -4), 'duck')
      .setDepth(3)
      .setScale(i === 1 ? 0.75 : 1)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) continue
    scene.tweens.add({
      targets: bird,
      x: x + 48,
      duration: 6000 + i * 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
      onYoyo: () => bird.setFlipX(true),
      onRepeat: () => bird.setFlipX(false),
    })
  }
}

/** A parede antecipa o exercício da oficina, sem entregar a solução. */
export function mural(p: Painter, shop: Shop) {
  const { rect, ellipse, px } = p
  const [deep, shadow, base, light, shine] = shops[shop]
  rect(0, 0, 94, 29, dark)
  rect(2, 2, 90, 25, base)
  rect(3, 3, 88, 23, deep)
  if (shop === 'atelie') {
    for (const [i, x] of [7, 36, 65].entries()) {
      rect(x, 4, 22, 21, cream)
      rect(x + 1, 5, 20, 19, dark)
      rect(x + 2, 6, 18, 17, ['#69ceda', '#f99477', '#535491'][i])
      ellipse(x + 13, 10, 3, 3, i === 2 ? cream : gold)
      if (i === 2) ellipse(x + 14, 9, 2, 2, '#535491')
      for (let dx = 0; dx < 18; dx++) {
        const h = 8 - Math.min(7, Math.abs(dx - 5))
        rect(x + 2 + dx, 23 - h, 1, h, ['#1c8b78', '#b84948', shadow][i])
        const h2 = 6 - Math.floor(Math.abs(dx - 14) / 3)
        rect(x + 2 + dx, 23 - h2, 1, h2, ['#9bbe4c', '#fdb440', light][i])
      }
      for (const dx of [4, 6, 8]) px(x + dx, 7 + (dx % 3), cream)
    }
  } else if (shop === 'pomar') {
    rect(3, 3, 88, 22, '#70d7d7')
    ellipse(46, 12, 7, 7, cream)
    for (const x of [15, 33, 58, 78]) ellipse(x, 21, 12, 6, '#57a854')
    rect(3, 20, 88, 6, light)
    for (const x of [14, 30, 64, 80]) {
      rect(x - 1, 10, 3, 14, dark)
      ellipse(x, 12, 8, 7, deep)
      ellipse(x - 1, 10, 7, 6, base)
      ellipse(x - 2, 8, 5, 3, light)
      for (const dx of [-4, 0, 4]) {
        ellipse(x + dx, dx === 0 ? 8 : 13, 2, 2, '#d12f45')
        px(x + dx, dx === 0 ? 7 : 12, cream)
      }
    }
  } else {
    for (const x of [5, 73])
      for (const y of [5, 12, 19]) {
        rect(x, y, 16, 6, '#ae4a36')
        rect(x, y, 15, 2, light)
        rect(x + 5, y + 2, 6, 2, cream)
      }
    // Histórico com dois ramos que voltam a se encontrar.
    rect(26, 18, 42, 2, shine)
    rect(35, 8, 23, 2, '#80e0e1')
    for (let i = 0; i < 10; i++) {
      rect(35 - Math.floor(i / 2), 8 + i, 2, 1, '#80e0e1')
      rect(56 + Math.floor(i / 2), 8 + i, 2, 1, '#80e0e1')
    }
    for (const x of [27, 46, 66, 39, 54]) {
      const y = x === 39 || x === 54 ? 9 : 19
      ellipse(x, y, 3, 3, dark)
      ellipse(x, y, 2, 2, y === 9 ? '#80e0e1' : cream)
    }
  }
}
