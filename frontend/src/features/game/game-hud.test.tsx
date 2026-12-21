import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { levelFixture, missionFixture, todayFixture } from '@/test/fixtures'
import { mockApi, renderAt } from '@/test/render'
import { GameHud } from './game-hud'

function renderHud() {
  const onOpen = vi.fn()
  renderAt('/', [
    { path: '/', element: <GameHud location="Escola Técnica" onOpen={onOpen} /> },
    { path: '/entrar', element: <p>Tela de entrada</p> },
  ])
  return onOpen
}

describe('GameHud', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows level progress and opens the lesson of the day directly', async () => {
    document.cookie = 'XSRF-TOKEN=t'
    mockApi({
      'GET /api/today': () => todayFixture(),
      'POST /api/missions/m1/start': () => ({ ...missionFixture, state: 'IN_PROGRESS' }),
    })
    const onOpen = renderHud()

    expect(await screen.findByText('Nível 1 · 1/2 aulas')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Aula de hoje' }))
    await vi.waitFor(() => expect(onOpen).toHaveBeenCalledWith({ type: 'lesson', missionId: 'm1' }))
  })

  it('leads to the final exam when every lesson of the level is done', async () => {
    mockApi({
      'GET /api/today': () =>
        todayFixture({ mission: null, level: levelFixture({ exam: { status: 'AVAILABLE', bestScore: null, attempts: 0, questionCount: 10 } }), next: { type: 'EXAM', levelId: 'l1', missionId: null } }),
    })
    const onOpen = renderHud()

    await userEvent.click(await screen.findByRole('button', { name: 'Prova final' }))
    expect(onOpen).toHaveBeenCalledWith({ type: 'exam', levelId: 'l1' })
  })

  it('leads to the level project after passing the exam', async () => {
    mockApi({ 'GET /api/today': () => todayFixture({ mission: null, next: { type: 'PROJECT', levelId: 'l1', missionId: null } }) })
    const onOpen = renderHud()

    await userEvent.click(await screen.findByRole('button', { name: 'Projeto do nível' }))
    expect(onOpen).toHaveBeenCalledWith({ type: 'project', levelId: 'l1' })
  })

  it('opens the report and the student sheet, and logs out', async () => {
    document.cookie = 'XSRF-TOKEN=t'
    mockApi({ 'GET /api/today': () => todayFixture(), 'POST /api/auth/logout': () => new Response(null, { status: 204 }) })
    const onOpen = renderHud()

    await userEvent.click(screen.getByRole('button', { name: 'Boletim' }))
    expect(onOpen).toHaveBeenCalledWith({ type: 'report' })
    await userEvent.click(screen.getByRole('button', { name: 'Ficha do aluno' }))
    expect(onOpen).toHaveBeenCalledWith({ type: 'profile' })
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(await screen.findByText('Tela de entrada')).toBeInTheDocument()
  })
})
