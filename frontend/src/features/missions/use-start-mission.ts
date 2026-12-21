import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { MissionDetail, MissionSummary } from '@/lib/types'

/** Inicia (ou retoma) uma missão; quem chama decide o que abrir em seguida. */
export function useStartMission(onStarted: (mission: MissionSummary) => void) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (missionId: string) => api<MissionSummary>(`/missions/${missionId}/start`, { method: 'POST' }),
    onSuccess: (mission) => {
      // O caderno inicializa a etapa ao montar. Use o progresso confirmado antes de reabri-lo.
      queryClient.setQueryData<MissionDetail>(['mission', mission.id], detail => detail && { ...detail, mission })
      queryClient.invalidateQueries({ queryKey: ['mission', mission.id] })
      queryClient.invalidateQueries({ queryKey: ['today'] })
      onStarted(mission)
    },
  })
}
