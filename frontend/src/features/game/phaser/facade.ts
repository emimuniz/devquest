import { shops, emblem } from './village'
import type { Building } from '../world/map'
import { canvas, painter, seeded } from './pixels'
import { TILE_SIZE } from './textures'

const wood = '#894337'
const ink = '#492939'
const honey = '#e49047'
const gold = '#ffce5b'
const cream = '#fff1c6'

/** Fachadas em camadas. A porta, a torre e o frontão se alinham com o portal do mapa. */
export function createBuildingCanvas(building: Building) {
  const w = building.width * TILE_SIZE
  const h = building.height * TILE_SIZE
  const { element, context } = canvas(w + 16, h + 30)
  const { rect, ellipse, px } = painter(context, 8, 30)
  const random = seeded(w)
  const school = building.style === 'school'
  const shop = building.style !== 'school' && building.style !== 'lab' ? building.style : undefined
  const [deep, shadow, base, light, shine] = shop
    ? shops[shop]
    : school
      ? ['#732a3e', '#ad3640', '#db493b', '#f86b3b', '#ffab55']
      : ['#263354', '#215674', '#167e91', '#2da5ae', '#76e3d8']
  const cx = (building.doors[0].x - building.x) * TILE_SIZE + 8

  function roof(x: number, y: number, width: number, height: number, slope: number) {
    for (let j = 0; j < height; j++) {
      const inset = Math.floor((height - j) * slope)
      const span = width - inset * 2
      rect(x + inset - 2, y + j, span + 4, 3, ink)
      rect(x + inset, y + j, span, 1, j % 5 === 4 ? shadow : j % 5 === 0 ? light : base)
      for (let i = j % 10 < 5 ? 1 : 5; i < span - 2; i += 8) {
        rect(x + inset + i, y + j, 1, 1, shadow)
        if (random() < 0.38) rect(x + inset + i + 1, y + j, 2, 1, j % 5 === 0 ? shine : light)
      }
      rect(x + inset, y + j, 2, 1, shine)
      rect(x + width - inset - 3, y + j, 3, 1, deep)
    }
    rect(x - 1, y + height, width + 2, 5, ink)
    rect(x, y + height, width, 2, deep)
    rect(x + 2, y + height, width - 4, 1, light)
  }

  function windowBox(x: number, y: number, flowers: boolean) {
    rect(x - 9, y, 18, 20, ink)
    rect(x - 7, y + 1, 14, 18, wood)
    for (const dx of [-6, 1]) {
      rect(x + dx, y + 2, 5, 6, gold)
      rect(x + dx, y + 3, 5, 3, cream)
      rect(x + dx, y + 10, 5, 7, '#ffad4c')
      rect(x + dx, y + 10, 3, 6, gold)
      px(x + dx + 1, y + 11, cream)
    }
    rect(x - 11, y + 18, 22, 3, ink)
    rect(x - 10, y + 18, 20, 1, honey)
    if (!flowers) return
    rect(x - 9, y + 20, 18, 5, wood)
    rect(x - 8, y + 22, 16, 2, honey)
    for (let i = -9; i < 10; i += 2) {
      const v = y + 19 - Math.floor(random() * 3)
      ellipse(x + i, v, 2, 2, '#38713f')
      rect(x + i, v - 2, 2, 2, i % 3 ? '#97c841' : '#ff6373')
      px(x + i, v - 3, cream)
    }
  }

  // Madeira, reboco e fundação de pedras.
  rect(0, 27, w, h - 27, ink)
  rect(3, 37, w - 6, h - 40, '#ffdc97')
  rect(3, 38, w - 6, 6, '#d59159')
  for (let i = 0; i < 90; i++) {
    rect(3 + Math.floor(random() * (w - 12)), 44 + Math.floor(random() * 26), 4, 2, '#f6bb70')
  }
  for (let i = 2; i < w - 3; i += 10) {
    rect(i, h - 7, 9, 5, '#986667')
    rect(i, h - 7, 8, 2, '#cc9581')
  }
  for (const x of shop ? [3, 31, w - 34, w - 6] : [3, 29, 53, w - 56, w - 32, w - 6]) {
    rect(x - 2, 38, 6, 36, ink)
    rect(x - 1, 38, 4, 34, wood)
    rect(x, 43, 1, 27, honey)
    rect(x - 3, 69, 8, 6, wood)
  }
  for (const x of shop ? [17, w - 17] : [17, 42, w - 42, w - 17]) windowBox(x, 47, true)
  for (const x of shop ? [w - 26] : [14, w - 26]) {
    rect(x, -4, 12, 23, ink)
    rect(x + 2, -3, 8, 22, wood)
    for (let i = 0; i < 5; i++) rect(x + 2, i * 4, 5 + (i % 3), 2, '#c46042')
    rect(x - 2, -6, 16, 5, ink)
    rect(x - 1, -5, 14, 2, honey)
  }
  roof(-5, 4, w + 10, 32, 0.36)
  rect(5, 2, w - 10, 4, ink)
  rect(6, 2, w - 12, 2, shine)
  for (const x of shop ? [] : [29, w - 29]) {
    rect(x - 11, 17, 22, 15, wood)
    windowBox(x, 12, false)
    roof(x - 12, 6, 24, 10, 0.85)
  }
  // Torre do relógio ou cúpula de cobre com antena.
  rect(cx - 20, 0, 40, 47, ink)
  rect(cx - 17, 1, 34, 40, wood)
  rect(cx - 14, 1, 28, 38, '#f4af60')
  if (shop) {
    roof(cx - 24, -14, 48, 16, 1.4)
    ellipse(cx, 18, 17, 17, ink)
    ellipse(cx, 18, 16, 16, gold)
    ellipse(cx, 18, 14, 14, deep)
    emblem(painter(context, 8, 30), shop, cx, 18)
    // Toldos de lona sobre as vitrines.
    for (const x of [3, w - 31]) {
      for (let j = 0; j < 7; j++) {
        const u = x + j * 4
        rect(u, 38, 4, 8, j % 2 ? cream : light)
        ellipse(u + 1, 46, 2, 2, j % 2 ? gold : shadow)
      }
    }
  } else if (school) {
    rect(cx - 1, -28, 2, 16, ink)
    rect(cx + 1, -27, 14, 7, '#e84036')
    rect(cx + 2, -26, 11, 2, gold)
    rect(cx + 11, -25, 6, 6, '#ed4935')
    roof(cx - 23, -18, 46, 17, 1.18)
    ellipse(cx, 17, 13, 13, ink)
    ellipse(cx, 17, 11, 11, honey)
    ellipse(cx, 17, 10, 10, cream)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      rect(cx + Math.round(8 * Math.sin(a)), 17 + Math.round(8 * Math.cos(a)), 1, 2, wood)
    }
    rect(cx, 11, 1, 7, ink)
    for (let i = 0; i < 5; i++) rect(cx + i, 17 + i, 2, 1, ink)
    ellipse(cx, 17, 1, 1, deep)
  } else {
    ellipse(cx, 3, 21, 21, ink)
    for (const r of [19, 14, 8]) {
      ellipse(cx, 3, r, 19, shadow)
      ellipse(cx - 1, 3, r - 2, 19, base)
    }
    rect(cx - 22, 1, 44, 5, ink)
    rect(cx - 21, 1, 42, 2, gold)
    rect(cx - 1, -25, 2, 10, ink)
    ellipse(cx, -24, 3, 3, gold)
    rect(cx - 14, 6, 28, 26, deep)
    // Símbolo de código.
    for (let i = -5; i <= 5; i++) {
      for (const side of [-1, 1]) rect(cx - 1 + (10 - Math.abs(i)) * side, 18 + i, 3, 2, shine)
      rect(cx - Math.round(i / 2), 18 + i, 2, 2, gold)
    }
  }
  rect(cx - 17, 40, 34, 40, ink)
  rect(cx - 14, 42, 28, 37, honey)
  rect(cx - 11, 44, 22, 36, ink)
  for (const x of [cx - 9, cx + 1]) {
    rect(x, 51, 8, 27, wood)
    rect(x + 1, 53, 6, 10, ink)
    rect(x + 2, 54, 4, 8, gold)
    rect(x + 2, 55, 2, 4, cream)
    rect(x + 1, 69, 6, 7, '#663036')
    rect(x + 3, 65, 2, 2, gold)
  }
  roof(cx - 23, 32, 46, 12, 0.68)
  rect(cx - 16, 78, 32, 2, '#ffe09b')
  ellipse(cx, 41, 4, 4, ink)
  ellipse(cx, 41, 2, 2, gold)
  return element
}
