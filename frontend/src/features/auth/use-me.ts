import { useQuery } from '@tanstack/react-query'
import { api, ApiError } from '@/lib/api'
import type { Me } from '@/lib/types'

export const meQueryKey = ['me'] as const

/** Usuário da sessão atual, ou null quando não há sessão. */
export function useMe() {
  return useQuery({
    queryKey: meQueryKey,
    queryFn: async () => {
      try {
        return await api<Me>('/me')
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null
        throw error
      }
    },
    staleTime: 5 * 60_000,
  })
}
