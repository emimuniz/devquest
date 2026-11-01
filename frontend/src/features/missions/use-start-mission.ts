import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { api } from '@/lib/api'
import type { MissionSummary } from '@/lib/types'

/**
 * Inicia (ou retoma) uma missão. Por padrão navega para a página dela; quem passa
 * {@code onStarted} decide o que fazer (por exemplo, abrir o caderno dentro do jogo).
 */
export function useStartMission(onStarted?: (mission: MissionSummary) => void) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: (missionId: string) => api<MissionSummary>(`/missions/${missionId}/start`, { method: 'POST' }),
    onSuccess: (mission) => {
      queryClient.invalidateQueries({ queryKey: ['mission', mission.id] })
      queryClient.invalidateQueries({ queryKey: ['today'] })
      if (onStarted) onStarted(mission)
      else navigate(`/missoes/${mission.id}`)
    },
  })
}
