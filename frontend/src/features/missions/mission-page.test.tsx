import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { MissionDetail } from '@/lib/types'
import { jsonResponse, renderAt } from '@/test/render'
import { MissionPage } from './mission-page'

const detail: MissionDetail = {
  mission: {
    id: 'm1',
    title: 'A consulta que levava 4 segundos',
    objective: 'Explicar índices B-tree.',
    trackId: 't1',
    trackTitle: 'Bancos de dados',
    conceptTitle: 'Índices B-tree',
    estimatedMinutes: 20,
    difficulty: 'EASY',
    stepCount: 8,
    state: 'NOT_STARTED',
    currentStep: 0,
  },
  sources: [
    {
      title: 'PostgreSQL 18 Documentation — 11.1. Introduction (Indexes)',
      author: 'PostgreSQL Global Development Group',
      url: 'https://www.postgresql.org/docs/18/indexes-intro.html',
      type: 'OFFICIAL_DOCS',
      publishedOn: null,
      accessedOn: '2026-11-01',
      validationStatus: 'VERIFIED',
    },
  ],
}

describe('MissionPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('lists the sources with link, type, access date and validation', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(detail)))
    renderAt('/missoes/m1', [{ path: '/missoes/:missionId', element: <MissionPage /> }])

    const link = await screen.findByRole('link', { name: /11\.1\. Introduction/ })
    expect(link).toHaveAttribute('href', 'https://www.postgresql.org/docs/18/indexes-intro.html')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getByText('Documentação oficial')).toBeInTheDocument()
    expect(screen.getByText('· consultada em 01/11/2026')).toBeInTheDocument()
    expect(screen.getByText(/Verificada/)).toBeInTheDocument()
    expect(screen.getByText('8 etapas')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Começar missão/ })).toBeInTheDocument()
  })
})
