import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Construction } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { ErrorState, LoadingState } from '@/components/query-state'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { api } from '@/lib/api'
import type { MissionSummary } from '@/lib/types'
import { MissionMeta } from './mission-meta'

export function MissionPage() {
  const { missionId = '' } = useParams()
  const mission = useQuery({
    queryKey: ['mission', missionId],
    queryFn: () => api<MissionSummary>(`/missions/${missionId}`),
  })

  if (mission.isPending) return <LoadingState />
  if (mission.isError) return <ErrorState message={mission.error.message} onRetry={() => mission.refetch()} />

  const data = mission.data
  return (
    <article className="grid gap-6">
      <Link to="/" className="flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden /> Voltar para Hoje
      </Link>
      <header className="grid gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{data.trackTitle}</Badge>
          <span className="text-xs text-muted-foreground">{data.conceptTitle}</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">{data.title}</h1>
        <p className="text-muted-foreground">{data.objective}</p>
        <MissionMeta mission={data} />
      </header>
      <Alert>
        <Construction aria-hidden />
        <AlertTitle>As etapas desta missão chegam na próxima entrega</AlertTitle>
        <AlertDescription>
          O player com curiosidade, explicação, funcionamento interno, experimento e desafio ainda está em construção.
          Seu início já foi registrado: em Hoje, esta missão aparece como “Continuar”.
        </AlertDescription>
      </Alert>
    </article>
  )
}
