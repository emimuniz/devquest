import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { todayFixture } from '@/test/fixtures'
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

function renderDialog(interactable: Interactable, onClose = vi.fn(), onOpen = vi.fn()) {
  renderAt('/', [{ path: '/', element: <NpcDialog interactable={interactable} onClose={onClose} onOpen={onOpen} /> }])
  return { onClose, onOpen }
}

describe('NpcDialog', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('walks through the lines and closes', async () => {
    const { onClose } = renderDialog({ id: 'zeca', kind: 'npc', name: 'Zeca', lines: ['Oi!', 'Tchau!'] })

    expect(screen.getByRole('dialog', { name: 'Zeca' })).toHaveTextContent('Oi!')
    expect(screen.getByRole('button', { name: 'Continuar' })).toHaveFocus()
    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(screen.getByText('Tchau!')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }))
    expect(onClose).toHaveBeenCalled()
  })

  it('closes with Escape', async () => {
    const { onClose } = renderDialog({ id: 'placa', kind: 'sign', name: 'Placa', lines: ['Em obras.'] })

    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
  })

  it('has the teacher offer the lesson of the day and open it in the notebook', async () => {
    document.cookie = 'XSRF-TOKEN=t'
    const today = todayFixture()
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(today))
      .mockResolvedValue(jsonResponse({ ...today.mission, state: 'IN_PROGRESS' }))
    vi.stubGlobal('fetch', fetchMock)
    const { onOpen } = renderDialog(teacher)

    await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))
    expect(await screen.findByRole('heading', { name: 'A consulta que levava 4 segundos' })).toBeInTheDocument()
    expect(screen.getByText(/Aula de hoje · Nível 1/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Começar aula' }))

    await vi.waitFor(() => expect(onOpen).toHaveBeenCalledWith({ type: 'lesson', missionId: 'm1' }))
    expect(fetchMock).toHaveBeenCalledWith('/api/missions/m1/start', expect.objectContaining({ method: 'POST' }))
  })

  it('tells the student when there is no lesson left', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(todayFixture({ mission: null, next: { type: 'DONE', levelId: null, missionId: null } }))))
    renderDialog({ ...teacher, lines: ['Olá!'] })

    expect(await screen.findByText(/concluiu todas as aulas/)).toBeInTheDocument()
  })

  it('sends the student to the final exam once every lesson is done', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(todayFixture({ mission: null, next: { type: 'EXAM', levelId: 'l1', missionId: null } }))))
    const { onOpen } = renderDialog({ ...teacher, lines: ['Olá!'] })

    await userEvent.click(await screen.findByRole('button', { name: 'Fazer a prova' }))
    expect(onOpen).toHaveBeenCalledWith({ type: 'exam', levelId: 'l1' })
  })
})
