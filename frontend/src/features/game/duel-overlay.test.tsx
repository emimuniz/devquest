import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderAt } from '@/test/render'
import { DuelOverlay } from './duel-overlay'
import { deal, DUELS, type DuelId } from './duels'
import { GameBridge } from './game-bridge'
import { useClub, rivals } from './use-club'
import { WORLDS } from './world/worlds'

vi.mock('@/features/auth/use-me', () => ({ useMe: () => ({ data: { id: 'test' } }) }))
vi.mock('./phaser/characters', () => ({ createPortraitDataUrl: () => undefined }))

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

function ClubView() {
  const club = useClub()
  return <DuelOverlay club={club} initial="logic" onClose={vi.fn()} />
}

describe('Clube de duelos', () => {
  it('preserves gold for the original five rivals and adds the trail after all nine', () => {
    const bridge = new GameBridge()
    bridge.setClub(['logic', 'loops', 'arrays', 'methods', 'sql'], true, rivals.length)
    expect(bridge.companion).toBe('gold')
    expect(bridge.starTrail).toBe(false)
    const all = rivals.map((r) => r.id)
    bridge.setClub(all, true, rivals.length)
    expect(bridge.starTrail).toBe(true)
    bridge.setClub(all, false, rivals.length)
    expect(bridge.companion).toBeNull()
    expect(bridge.victories.size).toBe(9)
  })

  it('offers each practice topic through one reachable rival', () => {
    const ids = Object.values(WORLDS).flatMap((world) =>
      Object.values(world.markers).flatMap((m) =>
        m.type === 'interactable' && m.interactable.duel ? [m.interactable.duel] : [],
      ),
    )
    expect(ids.sort()).toEqual(Object.keys(DUELS).sort())
  })

  it.each(Object.keys(DUELS) as DuelId[])('deals three different rounds with one answer each for %s', (id) => {
    const cards = deal(id)
    expect(new Set(cards.map((c) => c.prompt)).size).toBe(3)
    for (const card of cards) {
      expect(new Set(card.options).size).toBe(4)
      expect(card.options).toContain(card.answer)
      expect(card.why.length).toBeGreaterThan(15)
    }
  })

  it('explains mistakes, scores once per round and preserves the best result across rematches', async () => {
    const user = userEvent.setup()
    renderAt('/', [{ path: '/', element: <ClubView /> }])
    for (const correct of [true, false]) {
      for (let i = 0; i < 3; i++) {
        const title = screen.getByRole('heading', { level: 4 })
        const card = DUELS.logic.questions.find((q) => q.prompt === title.textContent)!
        const option = correct ? card.answer : card.distractors[0]
        const button = within(title.parentElement!).getByRole('button', { name: option })
        await user.click(button)
        expect(button).toBeDisabled()
        expect(screen.getByRole('status')).toHaveTextContent(card.why)
        await user.click(screen.getByRole('button', { name: i < 2 ? 'Próxima rodada' : 'Ver resultado' }))
      }
      expect(screen.getByRole('status')).toHaveTextContent(correct ? 'Você venceu!' : 'Vitória de Profª Luna')
      if (correct) await user.click(screen.getByRole('button', { name: 'Revanche' }))
    }
    await user.click(screen.getByRole('button', { name: 'Todos os rivais' }))
    await user.click(screen.getByRole('button', { name: 'Dispensar Pí' }))
    expect(screen.getByRole('button', { name: 'Chamar Pí' })).toBeInTheDocument()
    expect(screen.getByText('3/27')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('devquest:duels:v1:test')!)).toMatchObject({ logic: 3 })
  })
})

describe('Oficinas da vila', () => {
  it('offers four distinct alternatives on every card, even those left out of a match', () => {
    for (const duel of Object.values(DUELS)) {
      for (const question of duel.questions) {
        expect(new Set([question.answer, ...question.distractors]).size).toBe(4)
      }
    }
  })

  it.each([
    ['css', ['space-between'], 'Exposição pronta!'],
    ['binary', ['Peso 8', 'Peso 4', 'Peso 1'], 'Sinal recebido!'],
    ['python', ['range(4)'], 'Cesta completa!'],
    ['git', ['git add mapa.txt', 'git commit -m "Ponte"', 'git push origin vila'], 'Mapa entregue!'],
  ] as const)('allows experimentation, reset and transition to the %s duel', async (id, actions, feedback) => {
    const user = userEvent.setup()
    function View() {
      return <DuelOverlay club={useClub()} initial={id} onClose={vi.fn()} />
    }
    renderAt('/', [{ path: '/', element: <View /> }])
    const click = (name: string) => user.click(screen.getByRole('button', { name }))
    if (id === 'git') {
      await click('git push origin vila')
      expect(screen.getByText(/Antes de registrar/)).toBeInTheDocument()
    }
    for (const name of actions) await click(name)
    expect(screen.getByText(new RegExp(feedback))).toBeInTheDocument()
    await click('Reiniciar')
    expect(screen.queryByText(new RegExp(feedback))).not.toBeInTheDocument()
    await click('Ir direto ao duelo')
    const section = screen.getByRole('heading', { level: 4 }).parentElement!
    expect(within(section).getAllByRole('button')).toHaveLength(4)
    expect(localStorage.getItem('devquest:duels:v1:test')).toBeNull()
  })
})
