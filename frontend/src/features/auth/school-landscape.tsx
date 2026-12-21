import { useEffect, useRef } from 'react'
import { createBuildingCanvas } from '../game/phaser/facade'
import { tree, shrub } from '../game/phaser/garden'
import { canvas, painter, seeded } from '../game/phaser/pixels'
import { parseWorld } from '../game/world/map'
import { WORLDS } from '../game/world/worlds'

/** Panorama estático da escola, sem carregar o Phaser na página de entrada. */
function paintLandscape(ctx: CanvasRenderingContext2D) {
  const { rect, ellipse, px } = painter(ctx)
  const random = seeded(568)
  const rand = (n: number) => Math.floor(random() * n)
  const width = 640
  const sky = ctx.createLinearGradient(0, 0, 0, 187)
  sky.addColorStop(0, '#4eb1d3')
  sky.addColorStop(0.68, '#abebef')
  sky.addColorStop(1, '#fff4b8')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, 210)
  ellipse(473, 72, 36, 36, '#ffffb940')
  ellipse(473, 72, 26, 26, '#fffbc85c')
  ellipse(473, 72, 20, 20, '#ffffd7')
  for (let i = 0; i < 17; i++) {
    const x = rand(width)
    const y = 28 + rand(114)
    for (let j = 0; j < 8; j++) ellipse(x + rand(62), y, 10 + rand(8), 2 + rand(11), '#fffbe3')
    rect(x - 12, y + 2, 85, 4, '#d6f3f4')
    rect(x + 5, y + 6, 56, 4, '#bde7ee')
    rect(x + 31, y + 14, 40, 1, '#fffcea')
  }
  for (let i = 0; i < 8; i++) {
    const x = 90 + rand(90)
    const y = 45 + rand(27)
    for (let j = -3; j <= 3; j++) px(x + j, y - Math.round(Math.abs(j) * 0.55), '#397797')
  }
  for (const [i, color] of ['#83bfc7', '#64a6ac', '#478d92'].entries()) {
    for (let x = 0; x < width; x++) {
      const y = Math.floor(143 + i * 21 + Math.sin(x / 30 + i * 4) * 17 + Math.sin(x / 11 + i) * 6) - rand(3)
      rect(x, y, 1, 235 - y, color)
    }
  }
  const trees = [0, 1, 2, 3].map((i) => {
    const stamp = canvas(54, 58)
    tree(painter(stamp.context), i)
    return stamp.element
  })
  rect(0, 220, 640, 140, '#a8d454')
  for (let i = -15; i < 640; i += 15) ctx.drawImage(trees[rand(4)], i, 169 + rand(10))
  const { buildings } = parseWorld(WORLDS.patio)
  for (const [i, x] of [79, 401].entries()) {
    ellipse(x + 80, 261, 90, 10, '#79a844')
    ctx.drawImage(createBuildingCanvas(buildings[i]), x, 152)
    for (let j = 0; j < 99; j++) rect(x + 66 - Math.floor(j / 3), 262 + j, 30 + Math.floor(j * 0.67), 1, '#ffcc7e')
  }
  for (let i = 0; i < 1500; i++) {
    const x = rand(width)
    const y = 267 + rand(93)
    if (Math.min(Math.abs(x - 160), Math.abs(x - 480)) < 16 + (y - 262) / 3) continue
    rect(x, y, 2, 1, '#7bbc4c')
    if (i % 6) continue
    rect(x, y - 2, 1, 3, '#4a9645')
    rect(x - 1, y - 3, 3, 2, ['#fffdeb', '#ff7859', '#ffdf4a'][rand(3)])
  }
  for (let i = 0; i < 4; i++) {
    for (const x of [16, 554]) ctx.drawImage(trees[[1, 0, 2, 0][i]], x - 28 + rand(48), 153 + 33 * i)
  }
  for (let x = -10; x < 660; x += 15) shrub(painter(ctx), x, 352 + rand(20), 21, x + 90)
}

export function SchoolLandscape() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!window.CanvasRenderingContext2D) return
    const context = ref.current?.getContext('2d')
    if (context) paintLandscape(context)
  }, [])
  return (
    <canvas
      aria-hidden
      ref={ref}
      width={640}
      height={360}
      className="absolute inset-0 size-full object-cover [image-rendering:pixelated]"
    />
  )
}
