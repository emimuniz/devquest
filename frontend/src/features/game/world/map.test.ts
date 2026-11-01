import { describe, expect, it } from 'vitest'
import { findNearby, isWalkable, parseMap, TILE, type Point, type WorldMap } from './map'
import { SCHOOL_MARKERS, SCHOOL_ROWS } from './school'

/** Tiles alcançáveis andando a partir do ponto de partida. */
function reachable(world: WorldMap): Set<string> {
  const seen = new Set([`${world.spawn.x},${world.spawn.y}`])
  const queue: Point[] = [world.spawn]
  while (queue.length > 0) {
    const { x, y } = queue.shift()!
    for (const next of [
      { x: x + 1, y },
      { x: x - 1, y },
      { x, y: y + 1 },
      { x, y: y - 1 },
    ]) {
      const key = `${next.x},${next.y}`
      if (!seen.has(key) && isWalkable(world, next)) {
        seen.add(key)
        queue.push(next)
      }
    }
  }
  return seen
}

describe('school map', () => {
  const world = parseMap(SCHOOL_ROWS, SCHOOL_MARKERS)

  it('parses with a spawn point and every marker placed', () => {
    expect(world.width).toBe(32)
    expect(world.height).toBe(20)
    expect(world.tiles[world.spawn.y][world.spawn.x]).toBe(TILE.PATH)
    expect(world.interactables.map((i) => i.id).sort()).toEqual(
      ['bia', 'helena', 'placa-laboratorio', 'placa-saida', 'zeca'].sort(),
    )
  })

  it('lets the player reach every character and sign', () => {
    const walkable = reachable(world)
    for (const item of world.interactables) {
      const neighbours = [
        `${item.x + 1},${item.y}`,
        `${item.x - 1},${item.y}`,
        `${item.x},${item.y + 1}`,
        `${item.x},${item.y - 1}`,
      ]
      expect(neighbours.some((n) => walkable.has(n)), `${item.id} inalcançável`).toBe(true)
    }
  })

  it('has the teacher offer the lesson of the day', () => {
    expect(world.interactables.find((i) => i.id === 'helena')?.action).toBe('today-mission')
  })
})

describe('parseMap', () => {
  it('rejects rows with different widths', () => {
    expect(() => parseMap(['..@', '..'], { '@': { type: 'spawn', ground: TILE.GRASS } })).toThrow(/colunas/)
  })

  it('rejects unknown characters', () => {
    expect(() => parseMap(['.?@'], { '@': { type: 'spawn', ground: TILE.GRASS } })).toThrow(/desconhecido/)
  })

  it('requires a spawn point', () => {
    expect(() => parseMap(['...'], {})).toThrow(/partida/)
  })
})

describe('findNearby', () => {
  const world = parseMap(['.1...@...2'], {
    '@': { type: 'spawn', ground: TILE.GRASS },
    '1': { type: 'interactable', ground: TILE.GRASS, interactable: { id: 'a', kind: 'npc', name: 'A', lines: [] } },
    '2': { type: 'interactable', ground: TILE.GRASS, interactable: { id: 'b', kind: 'npc', name: 'B', lines: [] } },
  })

  it('returns nothing when everything is out of reach', () => {
    expect(findNearby(world, { x: 5, y: 0 })).toBeUndefined()
  })

  it('returns the closest one within reach', () => {
    expect(findNearby(world, { x: 2.2, y: 0 })?.id).toBe('a')
    expect(findNearby(world, { x: 8.5, y: 0 })?.id).toBe('b')
  })
})
