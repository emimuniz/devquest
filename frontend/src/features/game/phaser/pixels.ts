export type Painter = {
  rect: (x: number, y: number, w: number, h: number, color: string) => void
  px: (x: number, y: number, color: string) => void
  ellipse: (cx: number, cy: number, rx: number, ry: number, color: string) => void
}

export function canvas(width: number, height: number) {
  const element = document.createElement('canvas')
  element.width = width
  element.height = height
  const context = element.getContext('2d')
  if (!context) throw new Error('Canvas 2D indisponível')
  context.imageSmoothingEnabled = false
  return { element, context }
}

export function painter(context: CanvasRenderingContext2D, ox = 0, oy = 0): Painter {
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

export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
