import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ApiError } from '@/lib/api'
import type { Attempt } from '@/lib/types'

/**
 * Última tentativa (GET devolve 404 quando ainda não há nenhuma), início de nova tentativa e entrega.
 * {@code base} é `/missions/{id}/quiz` ou `/levels/{id}/exam`.
 */
export function useAssessment(base: string) {
  const queryClient = useQueryClient()
  const key = ['assessment', base]

  const latest = useQuery({
    queryKey: key,
    queryFn: async () => {
      try {
        return await api<Attempt>(base)
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null
        throw error
      }
    },
  })

  const refreshProgress = () => {
    queryClient.invalidateQueries({ queryKey: ['today'] })
    queryClient.invalidateQueries({ queryKey: ['journey'] })
  }

  const start = useMutation({
    mutationFn: () => api<Attempt>(`${base}/attempts`, { method: 'POST' }),
    onSuccess: (attempt) => queryClient.setQueryData(key, attempt),
  })

  const submit = useMutation({
    mutationFn: ({ id, answers }: { id: string; answers: Record<string, string> }) =>
      api<Attempt>(`/assessments/${id}/submit`, { method: 'POST', body: { answers } }),
    onSuccess: (attempt) => {
      queryClient.setQueryData(key, attempt)
      refreshProgress()
    },
  })

  return { latest, start, submit }
}
