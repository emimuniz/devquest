import { canvas, painter } from './pixels'
import { shops, emblem, mural } from './village'
import type Phaser from 'phaser'
import { TILE, type WorldMap } from '../world/map'
import { TILE_SIZE } from './textures'

export function decorateRoom(scene: Phaser.Scene, world: WorldMap) {
  const g = scene.add.graphics().setDepth(0.5)
  const width = world.width * TILE_SIZE
  const height = world.height * TILE_SIZE
  for (const x of [10, width - 16]) {
    g.fillStyle(0x492c35).fillRect(x, 13, 6, height - 24)
    g.fillStyle(0x975333).fillRect(x + 1, 14, 3, height - 25)
    for (const y of [16, 45, 96, height - 20]) {
      g.fillStyle(0xe79e52).fillRect(x, y, 6, 2)
    }
  }
  const lab = world.id === 'laboratorio'
  const center = width / 2
  const ink = 0x4d2836
  const brass = 0xffc14d
  const cream = 0xfff7b1
  const shop = world.id === 'atelie' || world.id === 'pomar' || world.id === 'correio' ? world.id : undefined
  const accent = shop ? parseInt(shops[shop][2].slice(1), 16) : lab ? 0x197482 : 0xb94144
  // Luz das janelas sobre o assoalho.
  for (const x of [34, width - 46]) {
    for (let j = 0; j < 33; j++) {
      const left = x + Math.floor(j * 0.55)
      const opacity = (j === 13 || j === 14 ? 0.09 : 0.29) * (1 - j / 45)
      g.fillStyle(0xffefb0, opacity)
        .fillRect(left, 48 + j, 7, 1)
        .fillRect(left + 9, 48 + j, 7, 1)
    }
  }
  // Madeira, hastes de bronze e flâmulas.
  g.fillStyle(ink).fillRect(16, 13, width - 32, 6)
  g.fillStyle(0xa55b38).fillRect(16, 14, width - 32, 3)
  g.fillStyle(0xec9f53).fillRect(16, 14, width - 32, 1)
  for (const x of [19, width - 31]) {
    g.fillStyle(ink).fillRect(x - 1, 17, 14, 22)
    g.fillStyle(accent).fillRect(x, 18, 12, 20)
    g.fillStyle(accent).fillTriangle(x, 38, x + 12, 38, x + 6, 44)
    g.fillStyle(brass)
      .fillRect(x - 2, 16, 16, 2)
      .fillRect(x + 1, 20, 10, 1)
    g.fillStyle(cream)
      .fillRect(x + 5, 24, 2, 10)
      .fillRect(x + 2, 28, 8, 2)
    g.fillStyle(brass).fillRect(x + 4, 27, 4, 4)
  }
  if (shop) {
    const key = 'emblem-' + shop
    if (!scene.textures.exists(key)) {
      const { element, context } = canvas(32, 32)
      emblem(painter(context), shop, 16, 16)
      scene.textures.addCanvas(key, element)
    }
    const wall = 'mural-' + shop
    if (!scene.textures.exists(wall)) {
      const { element, context } = canvas(94, 29)
      mural(painter(context), shop)
      scene.textures.addCanvas(wall, element)
    }
    scene.add.image(center, 32, wall).setDepth(3)
    for (const x of [56, 200]) {
      scene.add
        .image(x, 80, key)
        .setDepth(1000 + 96 + 1)
        .setScale(0.6)
    }
  }
  if (lab) {
    g.fillStyle(ink).fillRect(center - 47, 20, 94, 25)
    g.fillStyle(0x153449).fillRect(center - 45, 22, 90, 21)
    for (let i = 0; i < 5; i++) {
      g.fillStyle(0x255162).fillRect(center - 45, 23 + i * 4, 90, 1)
    }
    for (const x of [center - 41, center + 24]) {
      for (let i = 0; i < 4; i++) {
        g.fillStyle([0x66e9c8, 0xffb567, 0x68a6e3, 0x66e9c8][i])
        g.fillRect(x + i, 26 + i * 4, [12, 8, 14, 6][i], 2)
      }
    }
    for (const x of [center - 39, center + 9]) {
      g.fillStyle(ink).fillRect(x, 16, 29, 4)
      for (let i = 0; i < 6; i++) g.fillStyle(i % 3 ? 0x94e89d : brass).fillRect(x + 3 + i * 4, 17, 2, 1)
    }
  }
  for (const x of [40, width - 40]) {
    g.fillStyle(ink).fillRect(x - 1, 15, 2, 10)
    g.fillStyle(ink).fillRect(x - 4, 22, 8, 9)
    g.fillStyle(brass).fillRect(x - 3, 23, 6, 7)
    g.fillStyle(cream).fillRect(x - 2, 24, 4, 5)
    g.fillStyle(ink).fillRect(x - 5, 21, 10, 2)
    scene.add.image(x, 26, 'glow').setDepth(4).setScale(0.8)
  }
  const exit = world.portals[0].x * TILE_SIZE
  for (const [x, w] of [
    [10, exit - 10],
    [exit + 16, width - exit - 26],
  ]) {
    g.fillStyle(0x512d35).fillRect(x, height - 16, w, 8)
    g.fillStyle(0x9a5035).fillRect(x, height - 16, w, 5)
    g.fillStyle(0xf7b968).fillRect(x, height - 16, w, 2)
  }
  for (const y of [height - 14, height - 10, height - 6, height - 2]) {
    g.fillStyle(0x694041).fillRect(exit, y, 16, 2)
  }
  g.fillStyle(0xffdf75).fillTriangle(exit + 3, height - 19, exit + 13, height - 19, exit + 8, height - 14)
  world.tiles.forEach((row, j) =>
    row.forEach((tile, i) => {
      if (tile !== TILE.RUG) return
      const x = i * 16
      const y = j * 16
      if (shop) g.fillStyle(accent, 0.85).fillRect(x, y, 16, 16)
      g.fillStyle(0xfac365)
      if (row[i - 1] !== TILE.RUG) g.fillRect(x + 1, y, 1, 16)
      if (row[i + 1] !== TILE.RUG) g.fillRect(x + 14, y, 1, 16)
      if (world.tiles[j - 1]?.[i] !== TILE.RUG) g.fillRect(x, y + 1, 16, 1)
      if (world.tiles[j + 1]?.[i] !== TILE.RUG) g.fillRect(x, y + 14, 16, 1)
    }),
  )
}
