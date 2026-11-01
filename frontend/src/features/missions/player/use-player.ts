import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type { Challenge, MissionSummary, Step } from '@/lib/types'

export const stepsKey = (missionId: string) => ['mission', missionId, 'steps'] as const

export function useSteps(missionId: string) {
  return useQuery({ queryKey: stepsKey(missionId), queryFn: () => api<Step[]>(`/missions/${missionId}/steps`) })
}

export function useMoveTo(missionId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (step: number) =>
      api<MissionSummary>(`/missions/${missionId}/progress`, { method: 'PUT', body: { step } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['today'] }),
  })
}

export function useCompleteMission(missionId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api<MissionSummary>(`/missions/${missionId}/complete`, { method: 'POST' }),
    onSuccess: () => {
      // Removido (e não só invalidado): "Hoje" não deve exibir por um instante a missão já concluída.
      queryClient.removeQueries({ queryKey: ['today'] })
      queryClient.invalidateQueries({ queryKey: ['mission', missionId] })
    },
  })
}

type ChallengeAction = { type: 'hint' } | { type: 'answer'; option: string } | { type: 'solution' }

/** Dica, resposta e "não sei". O resultado substitui o desafio na lista de etapas em cache. */
export function useChallengeAction(missionId: string, challengeId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (action: ChallengeAction) => {
      const base = `/challenges/${challengeId}`
      if (action.type === 'hint') return api<Challenge>(`${base}/hints`, { method: 'POST' })
      if (action.type === 'solution') return api<Challenge>(`${base}/solution`, { method: 'POST' })
      return api<Challenge>(`${base}/attempts`, { method: 'POST', body: { option: action.option } })
    },
    onSuccess: (challenge) => {
      queryClient.setQueryData<Step[]>(stepsKey(missionId), (steps) =>
        steps?.map((step) => (step.challenge?.id === challenge.id ? { ...step, challenge } : step)),
      )
    },
  })
}
