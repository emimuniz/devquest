import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { ErrorState, LoadingState } from '@/components/query-state'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import type { MissionDetail } from '@/lib/types'
import { MissionMeta } from './mission-meta'
import { MissionPlayer } from './player/mission-player'
import { SourceList } from './source-list'
import { useStartMission } from './use-start-mission'

export function MissionPage() {
  const { missionId = '' } = useParams()
  const navigate = useNavigate()
  const detail = useQuery({
    queryKey: ['mission', missionId],
    queryFn: () => api<MissionDetail>(`/missions/${missionId}`),
  })
  // Já estamos na página: só atualiza o estado (o cache da missão é invalidado).
  const start = useStartMission(() => {})

  if (detail.isPending) return <LoadingState />
  if (detail.isError) return <ErrorState message={detail.error.message} onRetry={() => detail.refetch()} />

  const { mission, sources } = detail.data
  return (
    <div className="grid gap-8">
      <Link to="/" className="flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden /> Voltar para Hoje
      </Link>
      <header className="grid gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{mission.trackTitle}</Badge>
          <span className="text-xs text-muted-foreground">{mission.conceptTitle}</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">{mission.title}</h1>
        <p className="text-muted-foreground">{mission.objective}</p>
        <MissionMeta mission={mission} />
      </header>

      {mission.state === 'NOT_STARTED' ? (
        <div className="grid gap-3">
          {start.isError && (
            <Alert variant="destructive" role="alert">
              <AlertDescription>{start.error.message}</AlertDescription>
            </Alert>
          )}
          <Button size="lg" className="h-11 w-fit text-base" onClick={() => start.mutate(mission.id)} disabled={start.isPending}>
            Começar missão <ArrowRight aria-hidden />
          </Button>
        </div>
      ) : (
        <MissionPlayer mission={mission} exitLabel="Voltar para Hoje" onExit={() => navigate('/')} />
      )}

      <section aria-labelledby="fontes" className="grid gap-3 border-t pt-6">
        <h2 id="fontes" className="text-lg font-semibold">
          Fontes
        </h2>
        <p className="text-sm text-muted-foreground">
          As afirmações técnicas desta missão se apoiam nestas referências.
        </p>
        <SourceList sources={sources} />
      </section>
    </div>
  )
}
