import { describe, expect, it } from 'vitest'
import {
  findNearby,
  isWalkable,
  parseWorld,
  portalEntered,
  portalNearby,
  routeTo,
  TILE,
  type Point,
  type WorldMap,
} from './map'
import { WORLDS, START_WORLD } from './worlds'

/** Casas alcançáveis andando a partir de um ponto. */
function reachable(world: WorldMap, from: Point): Set<string> {
  const seen = new Set([`${from.x},${from.y}`])
  const queue: Point[] = [from]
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

const neighbours = ({ x, y }: Point) => [`${x + 1},${y}`, `${x - 1},${y}`, `${x},${y + 1}`, `${x},${y - 1}`]

describe.each(Object.values(WORLDS))('mundo $id', (definition) => {
  const world = parseWorld(definition)

  it('has its default spawn defined', () => {
    expect(world.spawns[definition.defaultSpawn]).toBeDefined()
  })

  it('places every spawn on a walkable tile', () => {
    for (const [id, spawn] of Object.entries(world.spawns)) {
      expect(isWalkable(world, spawn), `chegada ${id}`).toBe(true)
    }
  })

  it('lets the player reach every character, sign and door from every spawn', () => {
    for (const [id, spawn] of Object.entries(world.spawns)) {
      const walkable = reachable(world, spawn)
      for (const item of world.interactables) {
        expect(
          neighbours(item).some((n) => walkable.has(n)),
          `${item.id} inalcançável a partir de ${id}`,
        ).toBe(true)
      }
      for (const portal of world.portals) {
        expect(walkable.has(`${portal.x},${portal.y}`), `porta (${portal.x},${portal.y}) a partir de ${id}`).toBe(true)
      }
    }
  })

  it('has doors that lead to existing worlds and spawns', () => {
    for (const portal of world.portals) {
      const target = parseWorld(WORLDS[portal.to])
      expect(target.spawns[portal.spawn], `${portal.to}#${portal.spawn}`).toBeDefined()
    }
  })
})

describe('mundos da escola', () => {
  it('start at the courtyard entrance, not at a door', () => {
    expect(START_WORLD).toBe('patio')
    expect(WORLDS.patio.defaultSpawn).toBe('inicio')
  })

  it('put the school door inside the school building facade', () => {
    const patio = parseWorld(WORLDS.patio)
    const school = patio.buildings.find((b) => b.style === 'school')!
    expect(school).toMatchObject({ x: 3, y: 2, width: 9, height: 5 })
    expect(school.doors).toEqual([{ x: 7, y: 6 }])
    expect(patio.buildings.find((b) => b.style === 'lab')?.doors).toEqual([{ x: 24, y: 6 }])
  })

  it('has the teacher in the classroom offering the lesson of the day', () => {
    const sala = parseWorld(WORLDS['sala-bancos'])
    expect(sala.interactables.find((i) => i.id === 'helena')?.action).toBe('today-mission')
  })
})

describe('parseWorld', () => {
  const base = {
    id: 'patio' as const,
    location: 'Teste',
    defaultSpawn: 'inicio',
    markers: { '@': { type: 'spawn' as const, ground: TILE.GRASS, id: 'inicio' } },
  }

  it('rejects rows with different widths', () => {
    expect(() => parseWorld({ ...base, rows: ['..@', '..'] })).toThrow(/colunas/)
  })

  it('rejects unknown characters', () => {
    expect(() => parseWorld({ ...base, rows: ['.?@'] })).toThrow(/desconhecido/)
  })

  it('requires a spawn point', () => {
    expect(() => parseWorld({ ...base, rows: ['...'] })).toThrow(/chegada/)
  })
})

describe('findNearby and doors', () => {
  const world = parseWorld({
    id: 'patio',
    location: 'Teste',
    defaultSpawn: 'inicio',
    rows: ['.1...@..D2'],
    markers: {
      '@': { type: 'spawn', ground: TILE.GRASS, id: 'inicio' },
      D: { type: 'portal', ground: TILE.PATH, to: 'sala-bancos', spawn: 'entrada', label: 'Sala' },
      '1': { type: 'interactable', ground: TILE.GRASS, interactable: { id: 'a', kind: 'npc', name: 'A', lines: [] } },
      '2': { type: 'interactable', ground: TILE.GRASS, interactable: { id: 'b', kind: 'npc', name: 'B', lines: [] } },
    },
  })

  it('returns nothing when everything is out of reach', () => {
    expect(findNearby(world, { x: 5, y: 0 })).toBeUndefined()
  })

  it('returns the closest interactable within reach', () => {
    expect(findNearby(world, { x: 2.2, y: 0 })?.id).toBe('a')
    expect(findNearby(world, { x: 8.5, y: 0 })?.id).toBe('b')
  })

  it('enters a door even when the player is not pixel-aligned with it', () => {
    expect(portalEntered(world, { x: 7.7, y: 0.6 })?.to).toBe('sala-bancos')
    expect(portalEntered(world, { x: 8.3, y: -0.5 })?.to).toBe('sala-bancos')
    expect(portalEntered(world, { x: 6.9, y: 0 })).toBeUndefined()
  })

  it('offers a nearby door to enter with E', () => {
    expect(portalNearby(world, { x: 6.6, y: 0 })?.label).toBe('Sala')
    expect(portalNearby(world, { x: 5, y: 0 })).toBeUndefined()
  })
})

describe.each(Object.values(WORLDS))('caminhada por clique em $id', (definition) => {
  const world = parseWorld(definition)
  it('reaches every door and stops next to every person without entering another door', () => {
    for (const start of Object.values(world.spawns)) {
      for (const target of [...world.portals, ...world.interactables]) {
        const talk = 'kind' in target
        const route = routeTo(world, start, target, talk)
        expect(route[0]).toEqual(start)
        const end = route.at(-1)!
        if ('kind' in target && target.kind === 'npc') expect(end.y).toBe(target.y)
        expect(Math.abs(end.x - target.x) + Math.abs(end.y - target.y)).toBe(talk ? 1 : 0)
        for (const [i, point] of route.entries()) {
          expect(isWalkable(world, point)).toBe(true)
          if (i) expect(neighbours(route[i - 1])).toContain(point.x + ',' + point.y)
          if (talk || point !== end) expect(portalEntered(world, point)).toBeUndefined()
        }
      }
    }
  })

  it('ignores clicks outside the walkable area', () => {
    expect(routeTo(world, world.spawns[definition.defaultSpawn], { x: -1, y: -1 })).toEqual([])
  })
})

describe('Vila do Sul', () => {
  it('connects the courtyard to the river and each workshop back to its own doorstep', () => {
    const patio = parseWorld(WORLDS.patio)
    const village = parseWorld(WORLDS.vila)
    expect(patio.portals.find((p) => p.to === 'vila')?.y).toBe(patio.height - 1)
    const north = village.portals.find((p) => p.to === 'patio')!
    // Deixe espaço acima dos pés para a caixa do jogador alcançar a saída norte.
    expect(north.y).toBeGreaterThanOrEqual(2)
    for (const house of village.buildings) {
      const door = house.doors[0]
      const entrance = village.portals.find((p) => p.x === door.x && p.y === door.y)!
      const exit = parseWorld(WORLDS[entrance.to]).portals[0]
      expect(exit.to).toBe('vila')
      expect(village.spawns[exit.spawn]).toEqual({ x: door.x, y: door.y + 1 })
    }
    const jun = village.interactables.find((n) => n.duel === 'binary')!
    expect(routeTo(village, jun, north).some((p) => village.tiles[p.y].includes(TILE.WATER))).toBe(true)
  })
})
