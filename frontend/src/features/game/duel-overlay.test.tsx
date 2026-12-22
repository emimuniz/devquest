import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderAt } from '@/test/render'
import { DuelOverlay } from './duel-overlay'
import { deal, DUELS, type DuelId } from './duels'
import { useClub } from './use-club'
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
      expect(new Set(card.options).size).toBe(3)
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
    expect(screen.getByText('3/15')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('devquest:duels:v1:test')!)).toMatchObject({ logic: 3 })
  })
})
