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

/** Contorno de 1 pixel em volta do que foi desenhado numa região. */
export function outline(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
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
  context.fillStyle = color
  for (const [px, py] of edges) context.fillRect(x + px, y + py, 1, 1)
}
