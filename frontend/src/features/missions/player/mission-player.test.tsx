import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { attemptFixture, challengeFixture, missionFixture, resolutionFixture, stepsFixture } from '@/test/fixtures'
import { mockApi, renderAt } from '@/test/render'
import { MissionPlayer } from './mission-player'

function renderPlayer(onExit = vi.fn(), mission = missionFixture) {
  renderAt('/', [{ path: '/', element: <MissionPlayer mission={mission} exitLabel="Voltar para a escola" onExit={onExit} /> }])
  return onExit
}

describe('MissionPlayer', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows the step with its nature, progress and Markdown body', async () => {
    mockApi({ 'GET /api/missions/m1/steps': () => stepsFixture() })
    renderPlayer()

    expect(await screen.findByRole('heading', { name: 'Uma consulta, dois tempos' })).toBeInTheDocument()
    expect(screen.getByText('Etapa 1 de 3 · Curiosidade')).toBeInTheDocument()
    expect(screen.getByText('Cenário fictício')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()
  })

  it('cannot move past an open challenge but explains how to get unstuck', async () => {
    document.cookie = 'XSRF-TOKEN=t'
    mockApi({
      'GET /api/missions/m1/steps': () => stepsFixture(),
      'PUT /api/missions/m1/progress': () => ({ ...missionFixture, currentStep: 2 }),
    })
    renderPlayer()

    await userEvent.click(await screen.findByRole('button', { name: /Próxima/ }))
    expect(await screen.findByRole('heading', { name: 'Previsão' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Próxima/ })).toBeDisabled()
    expect(screen.getByText(/peça uma dica ou veja a solução para seguir/)).toBeInTheDocument()
  })

  it('completes the mission and summarizes how the challenges went', async () => {
    document.cookie = 'XSRF-TOKEN=t'
    const solved = challengeFixture({
      status: 'SOLVED',
      attempts: [{ option: 'b', correct: true, explanation: 'ok', afterSolution: false }],
      resolution: resolutionFixture,
    })
    const fetchMock = mockApi({
      'GET /api/missions/m1/steps': () => stepsFixture(solved),
      'GET /api/missions/m1/quiz': () => attemptFixture({ submitted: true, score: 8, passed: true }),
      'POST /api/missions/m1/complete': () => ({ ...missionFixture, state: 'COMPLETED', currentStep: 3 }),
    })
    const onExit = renderPlayer(vi.fn(), { ...missionFixture, currentStep: 3 })

    expect(await screen.findByRole('heading', { name: 'O que levar' })).toBeInTheDocument()
    expect(await screen.findByText(/Nota 8,0 de 10/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /Concluir aula/ }))

    expect(await screen.findByRole('heading', { name: 'Aula concluída!' })).toBeInTheDocument()
    expect(screen.getByText(/1 de 1 desafios resolvidos por você \(1 de primeira, sem dica\)/)).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('/api/missions/m1/complete', expect.objectContaining({ method: 'POST' }))
    await userEvent.click(screen.getByRole('button', { name: 'Voltar para a escola' }))
    expect(onExit).toHaveBeenCalled()
  })
  it('ends the lesson with a quiz that must be handed in before concluding', async () => {
    mockApi({
      'GET /api/missions/m1/steps': () => stepsFixture(challengeFixture({ status: 'SOLVED', resolution: resolutionFixture })),
      'GET /api/missions/m1/quiz': () => new Response(null, { status: 404 }),
    })
    renderPlayer(vi.fn(), { ...missionFixture, currentStep: 3 })

    expect(await screen.findByRole('heading', { name: 'Questionário da aula' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Começar o questionário' })).toBeEnabled()
    expect(screen.getByRole('button', { name: /Concluir aula/ })).toBeDisabled()
    expect(screen.getByText('Entregue o questionário para concluir a aula.')).toBeInTheDocument()
  })
})
