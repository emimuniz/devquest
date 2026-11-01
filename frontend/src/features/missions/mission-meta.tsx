import { Clock, Gauge, ListOrdered } from 'lucide-react'
import { difficultyLabels, type MissionSummary } from '@/lib/types'

export function MissionMeta({ mission }: { mission: MissionSummary }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
      <li className="flex items-center gap-1.5">
        <Clock className="size-4" aria-hidden />
        <span>~{mission.estimatedMinutes} min</span>
      </li>
      <li className="flex items-center gap-1.5">
        <Gauge className="size-4" aria-hidden />
        <span>Dificuldade {difficultyLabels[mission.difficulty].toLowerCase()}</span>
      </li>
      {mission.stepCount > 0 && (
        <li className="flex items-center gap-1.5">
          <ListOrdered className="size-4" aria-hidden />
          <span>{mission.stepCount} etapas</span>
        </li>
      )}
    </ul>
  )
}
