import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { MissionSummary, Today } from '@/lib/types'
import { jsonResponse, renderAt } from '@/test/render'
import { TodayPage } from './today-page'

const mission: MissionSummary = {
  id: 'm1',
  title: 'A consulta que levava 4 segundos',
  objective: 'Explicar por que um índice B-tree acelera buscas.',
  trackId: 't1',
  trackTitle: 'Bancos de dados',
  conceptTitle: 'Índices B-tree',
  estimatedMinutes: 20,
  difficulty: 'EASY',
  stepCount: 8,
  state: 'NOT_STARTED',
  currentStep: 0,
}

function today(overrides: Partial<Today> = {}): Today {
  return {
    displayName: 'Ana',
    mission,
    progress: { completedMissions: 0, currentTrack: { title: 'Bancos de dados', completedMissions: 0, totalMissions: 3 } },
    ...overrides,
  }
}

function renderToday() {
  return renderAt('/', [
    { path: '/', element: <TodayPage /> },
    { path: '/missoes/:missionId', element: <p>Página da missão</p> },
  ])
}

describe('TodayPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows the recommended mission with a single primary action', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(today())))
    renderToday()

    expect(await screen.findByRole('heading', { name: 'A consulta que levava 4 segundos' })).toBeInTheDocument()
    expect(screen.getByText('~20 min')).toBeInTheDocument()
    expect(screen.getByText('0 de 3 missões')).toBeInTheDocument()
    expect(screen.getByText('8 etapas')).toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(screen.getByRole('button', { name: /começar missão/i })).toBeEnabled()
  })

  it('offers to continue an interrupted mission', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(jsonResponse(today({ mission: { ...mission, state: 'IN_PROGRESS', currentStep: 3 } }))),
    )
    renderToday()

    expect(await screen.findByRole('button', { name: /continuar missão/i })).toBeInTheDocument()
    expect(screen.getByText('Etapa 3 de 8')).toBeInTheDocument()
    expect(screen.getByText('Em andamento')).toBeInTheDocument()
  })

  it('starts the mission and navigates to it', async () => {
    document.cookie = 'XSRF-TOKEN=t'
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(today()))
      .mockResolvedValue(jsonResponse({ ...mission, state: 'IN_PROGRESS' }))
    vi.stubGlobal('fetch', fetchMock)
    renderToday()

    await userEvent.click(await screen.findByRole('button', { name: /começar missão/i }))

    expect(await screen.findByText('Página da missão')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('/api/missions/m1/start', expect.objectContaining({ method: 'POST' }))
  })

  it('shows an empty state when every mission is done', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(today({ mission: null }))))
    renderToday()

    expect(await screen.findByRole('heading', { name: 'Você está em dia!' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows the error and lets the user retry', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ detail: 'Falhou' }, 500))
      .mockResolvedValue(jsonResponse(today()))
    vi.stubGlobal('fetch', fetchMock)
    renderToday()

    expect(await screen.findByText('Falhou')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByRole('button', { name: /começar missão/i })).toBeInTheDocument()
  })
})
