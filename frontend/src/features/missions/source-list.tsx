import { BadgeCheck, ExternalLink } from 'lucide-react'
import { sourceTypeLabels, validationLabels, type Source } from '@/lib/types'

const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone: 'UTC' })

function formatDate(isoDate: string) {
  return dateFormat.format(new Date(`${isoDate}T00:00:00Z`))
}

export function SourceList({ sources }: { sources: Source[] }) {
  if (sources.length === 0) {
    return <p className="text-sm text-muted-foreground">Esta missão ainda não tem fontes cadastradas.</p>
  }
  return (
    <ol className="grid gap-3">
      {sources.map((source) => (
        <li key={source.url} className="grid gap-0.5 text-sm">
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
          >
            {source.title}
            <ExternalLink className="size-3.5" aria-hidden />
            <span className="sr-only">(abre em nova aba)</span>
          </a>
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            <span>{sourceTypeLabels[source.type]}</span>
            {source.author && <span>· {source.author}</span>}
            {source.publishedOn && <span>· publicada em {formatDate(source.publishedOn)}</span>}
            <span>· consultada em {formatDate(source.accessedOn)}</span>
            <span className="inline-flex items-center gap-0.5">
              ·{' '}
              {source.validationStatus === 'VERIFIED' && <BadgeCheck className="size-3.5 text-primary" aria-hidden />}
              {validationLabels[source.validationStatus]}
            </span>
          </p>
        </li>
      ))}
    </ol>
  )
}
