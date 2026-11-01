import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Construction } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { ErrorState, LoadingState } from '@/components/query-state'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { api } from '@/lib/api'
import type { MissionDetail } from '@/lib/types'
import { MissionMeta } from './mission-meta'
import { SourceList } from './source-list'

export function MissionPage() {
  const { missionId = '' } = useParams()
  const detail = useQuery({
    queryKey: ['mission', missionId],
    queryFn: () => api<MissionDetail>(`/missions/${missionId}`),
  })

  if (detail.isPending) return <LoadingState />
  if (detail.isError) return <ErrorState message={detail.error.message} onRetry={() => detail.refetch()} />

  const { mission, sources } = detail.data
  return (
    <article className="grid gap-8">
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
      <Alert>
        <Construction aria-hidden />
        <AlertTitle>As etapas desta missão chegam na próxima entrega</AlertTitle>
        <AlertDescription>
          O conteúdo já está pronto e revisado; o player com curiosidade, explicação, funcionamento interno,
          experimento e desafios ainda está em construção. Seu início já foi registrado: em Hoje, esta missão
          aparece como “Continuar”.
        </AlertDescription>
      </Alert>
      <section aria-labelledby="fontes" className="grid gap-3">
        <h2 id="fontes" className="text-lg font-semibold">
          Fontes
        </h2>
        <p className="text-sm text-muted-foreground">
          As afirmações técnicas desta missão se apoiam nestas referências.
        </p>
        <SourceList sources={sources} />
      </section>
    </article>
  )
}
