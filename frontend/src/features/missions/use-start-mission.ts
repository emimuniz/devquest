import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { api } from '@/lib/api'
import type { MissionSummary } from '@/lib/types'

export function useStartMission() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: (missionId: string) => api<MissionSummary>(`/missions/${missionId}/start`, { method: 'POST' }),
    onSuccess: (mission) => {
      queryClient.invalidateQueries({ queryKey: ['mission', mission.id] })
      queryClient.invalidateQueries({ queryKey: ['today'] })
      navigate(`/missoes/${mission.id}`)
    },
  })
}
