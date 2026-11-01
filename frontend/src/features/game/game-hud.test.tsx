import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Today } from '@/lib/types'
import { missionFixture } from '@/test/fixtures'
import { mockApi, renderAt } from '@/test/render'
import { GameHud } from './game-hud'

const today = (overrides: Partial<Today> = {}): Today => ({
  displayName: 'Ana',
  mission: { ...missionFixture, state: 'NOT_STARTED' },
  progress: { completedMissions: 1, currentTrack: { title: 'Bancos de dados', completedMissions: 1, totalMissions: 3 } },
  ...overrides,
})

function renderHud() {
  const onOpenLesson = vi.fn()
  const onOpenProfile = vi.fn()
  renderAt('/', [
    { path: '/', element: <GameHud location="Escola Técnica" onOpenLesson={onOpenLesson} onOpenProfile={onOpenProfile} /> },
    { path: '/entrar', element: <p>Tela de entrada</p> },
  ])
  return { onOpenLesson, onOpenProfile }
}

describe('GameHud', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows track progress and opens the lesson of the day directly', async () => {
    document.cookie = 'XSRF-TOKEN=t'
    mockApi({
      'GET /api/today': () => today(),
      'POST /api/missions/m1/start': () => ({ ...missionFixture, state: 'IN_PROGRESS' }),
    })
    const { onOpenLesson } = renderHud()

    expect(await screen.findByText('Bancos de dados: 1 de 3 aulas')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Aula de hoje' }))
    await vi.waitFor(() => expect(onOpenLesson).toHaveBeenCalledWith('m1'))
  })

  it('offers to continue a lesson in progress', async () => {
    mockApi({ 'GET /api/today': () => today({ mission: { ...missionFixture, state: 'IN_PROGRESS' } }) })
    renderHud()

    expect(await screen.findByRole('button', { name: 'Continuar aula' })).toBeEnabled()
  })

  it('disables the shortcut when every lesson is done', async () => {
    mockApi({ 'GET /api/today': () => today({ mission: null }) })
    renderHud()

    expect(await screen.findByRole('button', { name: 'Nenhuma aula pendente' })).toBeDisabled()
  })

  it('opens the student sheet and logs out', async () => {
    document.cookie = 'XSRF-TOKEN=t'
    mockApi({ 'GET /api/today': () => today(), 'POST /api/auth/logout': () => new Response(null, { status: 204 }) })
    const { onOpenProfile } = renderHud()

    await userEvent.click(screen.getByRole('button', { name: 'Ficha do aluno' }))
    expect(onOpenProfile).toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(await screen.findByText('Tela de entrada')).toBeInTheDocument()
  })
})
