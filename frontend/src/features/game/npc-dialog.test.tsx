import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Today } from '@/lib/types'
import { jsonResponse, renderAt } from '@/test/render'
import { NpcDialog } from './npc-dialog'
import type { Interactable } from './world/map'

const teacher: Interactable = {
  id: 'helena',
  kind: 'npc',
  name: 'Profª Helena',
  lines: ['Bem-vindo!', 'Vamos estudar?'],
  action: 'today-mission',
}

const today: Today = {
  displayName: 'Ana',
  mission: {
    id: 'm1',
    title: 'A consulta que levava 4 segundos',
    objective: 'Explicar índices.',
    trackId: 't1',
    trackTitle: 'Bancos de dados',
    conceptTitle: 'Índices B-tree',
    estimatedMinutes: 20,
    difficulty: 'EASY',
    stepCount: 8,
    state: 'NOT_STARTED',
    currentStep: 0,
  },
  progress: { completedMissions: 0, currentTrack: null },
}

function renderDialog(interactable: Interactable, onClose = vi.fn()) {
  renderAt('/jogo', [
    { path: '/jogo', element: <NpcDialog interactable={interactable} onClose={onClose} /> },
    { path: '/missoes/:missionId', element: <p>Página da missão</p> },
  ])
  return onClose
}

describe('NpcDialog', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('walks through the lines and closes', async () => {
    const onClose = renderDialog({ id: 'zeca', kind: 'npc', name: 'Zeca', lines: ['Oi!', 'Tchau!'] })

    expect(screen.getByRole('dialog', { name: 'Zeca' })).toHaveTextContent('Oi!')
    expect(screen.getByRole('button', { name: 'Continuar' })).toHaveFocus()
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(screen.getByText('Tchau!')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }))
    expect(onClose).toHaveBeenCalled()
  })

  it('closes with Escape', async () => {
    const onClose = renderDialog({ id: 'placa', kind: 'sign', name: 'Placa', lines: ['Em obras.'] })

    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
  })

  it('has the teacher offer the lesson of the day and start it', async () => {
    document.cookie = 'XSRF-TOKEN=t'
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(today))
      .mockResolvedValue(jsonResponse({ ...today.mission, state: 'IN_PROGRESS' }))
    vi.stubGlobal('fetch', fetchMock)
    renderDialog(teacher)

    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(await screen.findByRole('heading', { name: 'A consulta que levava 4 segundos' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Começar aula' }))

    expect(await screen.findByText('Página da missão')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('/api/missions/m1/start', expect.objectContaining({ method: 'POST' }))
  })

  it('tells the student when there is no lesson left', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ ...today, mission: null })))
    renderDialog({ ...teacher, lines: ['Olá!'] })

    expect(await screen.findByText(/concluiu todas as aulas/)).toBeInTheDocument()
  })
})
