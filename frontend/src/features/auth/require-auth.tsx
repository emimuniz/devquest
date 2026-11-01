import { Navigate, Outlet, useLocation } from 'react-router'
import { ErrorState, LoadingState } from '@/components/query-state'
import { useMe } from './use-me'

export function RequireAuth() {
  const me = useMe()
  const location = useLocation()

  if (me.isPending) return <LoadingState />
  if (me.isError) return <ErrorState message={me.error.message} onRetry={() => me.refetch()} />
  if (!me.data) return <Navigate to="/entrar" replace state={{ from: location.pathname }} />
  return <Outlet />
}
