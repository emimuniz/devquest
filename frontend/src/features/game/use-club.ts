import { useMemo, useState } from 'react'
import { useMe } from '@/features/auth/use-me'
import type { DuelId } from './duels'
import { WORLDS } from './world/worlds'

const sequence: DuelId[] = ['logic', 'loops', 'arrays', 'methods', 'sql', 'css', 'python', 'git', 'binary']
export const rivals = Object.values(WORLDS)
  .flatMap((world) =>
    Object.values(world.markers).flatMap((marker) => {
      if (marker.type !== 'interactable' || !marker.interactable.duel) return []
      const { duel, name, look } = marker.interactable
      return [{ id: duel, name: name.split(',')[0], location: world.location, look }]
    }),
  )
  .sort((a, b) => sequence.indexOf(a.id) - sequence.indexOf(b.id))

type Scores = Partial<Record<DuelId, number>>
function readScores(key: string): Scores {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '{}')
    return Object.fromEntries(rivals.map(({ id }) => [id, [1, 2, 3].includes(saved[id]) ? saved[id] : 0]))
  } catch {
    return {}
  }
}

/** A escola só é montada após a identificação da conta em RequireAuth. */
export function useClub() {
  const me = useMe()
  const key = 'devquest:duels:v1:' + me.data?.id
  const [scores, setScores] = useState(() => readScores(key))
  const [localOnly, setLocalOnly] = useState(false)
  const [following, setFollowing] = useState(true)
  const total = rivals.reduce((sum, r) => sum + (scores[r.id] ?? 0), 0)
  const victories = useMemo(() => rivals.filter((r) => (scores[r.id] ?? 0) >= 2).map((r) => r.id), [scores])

  function record(duel: DuelId, score: number) {
    const updated = { ...scores, [duel]: Math.max(score, scores[duel] ?? 0) }
    setScores(updated)
    try {
      if (me.data) localStorage.setItem(key, JSON.stringify(updated))
    } catch {
      setLocalOnly(true)
    }
  }

  return { scores, total, record, localOnly, victories, wins: victories.length, following, setFollowing }
}

export type Club = ReturnType<typeof useClub>
