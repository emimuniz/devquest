import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Map } from 'lucide-react'
import { ErrorState, LoadingState } from '@/components/query-state'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { MissionMeta } from '@/features/missions/mission-meta'
import { useStartMission } from '@/features/missions/use-start-mission'
import { api } from '@/lib/api'
import type { MissionSummary, Today } from '@/lib/types'

export function TodayPage() {
  const today = useQuery({ queryKey: ['today'], queryFn: () => api<Today>('/today') })

  if (today.isPending) return <LoadingState label="Preparando sua missão…" />
  if (today.isError) return <ErrorState message={today.error.message} onRetry={() => today.refetch()} />

  const { displayName, mission, progress } = today.data
  const track = progress.currentTrack

  return (
    <div className="grid gap-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Olá, {displayName}</h1>
        <p className="text-muted-foreground">
          {mission?.state === 'IN_PROGRESS' ? 'Sua missão está esperando por você.' : 'Esta é sua missão de hoje.'}
        </p>
      </header>

      {mission ? <MissionCard mission={mission} /> : <NoMissionCard />}

      <section aria-labelledby="progresso" className="grid gap-3">
        <h2 id="progresso" className="text-sm font-medium text-muted-foreground">
          Seu progresso
        </h2>
        {track && (
          <div className="grid gap-2">
            <div className="flex items-baseline justify-between text-sm">
              <span className="flex items-center gap-1.5">
                <Map className="size-4 text-primary" aria-hidden /> Trilha {track.title}
              </span>
              <span className="text-muted-foreground">
                {track.completedMissions} de {track.totalMissions} missões
              </span>
            </div>
            <Progress
              value={track.totalMissions === 0 ? 0 : (track.completedMissions / track.totalMissions) * 100}
              aria-label={`Progresso na trilha ${track.title}`}
            />
          </div>
        )}
        <p className="text-sm text-muted-foreground">
          {progress.completedMissions === 0
            ? 'Nenhuma missão concluída ainda. Toda jornada começa pela primeira.'
            : `${progress.completedMissions} ${progress.completedMissions === 1 ? 'missão concluída' : 'missões concluídas'} no total.`}
        </p>
        <p className="text-xs text-muted-foreground">
          Revisões espaçadas e progresso em dupla aparecerão aqui nas próximas entregas.
        </p>
      </section>
    </div>
  )
}

function MissionCard({ mission }: { mission: MissionSummary }) {
  const start = useStartMission()
  const inProgress = mission.state === 'IN_PROGRESS'

  return (
    <Card className="border-primary/30">
      <CardHeader>
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{mission.trackTitle}</Badge>
          <span className="text-xs text-muted-foreground">{mission.conceptTitle}</span>
          {inProgress && <Badge>Em andamento</Badge>}
        </div>
        <CardTitle>
          <h2 className="text-xl">{mission.title}</h2>
        </CardTitle>
        <CardDescription>
          <span className="font-medium text-foreground">Objetivo: </span>
          {mission.objective}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <MissionMeta mission={mission} />
        {inProgress && mission.currentStep > 0 && mission.stepCount > 0 && (
          <div className="grid gap-1.5">
            <span className="text-sm text-muted-foreground">
              Etapa {mission.currentStep} de {mission.stepCount}
            </span>
            <Progress
              value={(mission.currentStep / mission.stepCount) * 100}
              aria-label={`Progresso na missão: etapa ${mission.currentStep} de ${mission.stepCount}`}
            />
          </div>
        )}
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-3">
        {start.isError && (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{start.error.message}</AlertDescription>
          </Alert>
        )}
        <Button size="lg" className="h-11 text-base" onClick={() => start.mutate(mission.id)} disabled={start.isPending}>
          {inProgress ? 'Continuar missão' : 'Começar missão'}
          <ArrowRight aria-hidden />
        </Button>
      </CardFooter>
    </Card>
  )
}

function NoMissionCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-xl">Você está em dia!</h2>
        </CardTitle>
        <CardDescription>
          Você concluiu todas as missões disponíveis. Novas missões serão publicadas em breve.
        </CardDescription>
      </CardHeader>
    </Card>
  )
}
