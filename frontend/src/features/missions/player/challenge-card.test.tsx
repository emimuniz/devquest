import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { challengeFixture, resolutionFixture } from '@/test/fixtures'
import { mockApi, renderAt } from '@/test/render'
import { ChallengeCard } from './challenge-card'

function renderCard(challenge = challengeFixture()) {
  // O card lê o desafio das props; o resultado das ações vai para o cache, então re-renderizamos via rota.
  return renderAt('/', [{ path: '/', element: <ChallengeCard missionId="m1" challenge={challenge} /> }])
}

describe('ChallengeCard', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('sends the chosen option and keeps Responder disabled until one is chosen', async () => {
    document.cookie = 'XSRF-TOKEN=t'
    const fetchMock = mockApi({ 'POST /api/challenges/c1/attempts': () => challengeFixture() })
    renderCard()

    const answer = screen.getByRole('button', { name: 'Responder' })
    expect(answer).toBeDisabled()
    await userEvent.click(screen.getByRole('radio', { name: /cliente_id \+ 1 = 43/ }))
    await userEvent.click(answer)

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/challenges/c1/attempts',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ option: 'b' }) }),
    )
  })

  it('explains a wrong answer and invites another try', () => {
    renderCard(challengeFixture({ attempts: [{ option: 'a', correct: false, explanation: 'Igualdade usa o índice.', afterSolution: false }] }))

    expect(screen.getByText('Ainda não, e tudo bem errar aqui.')).toBeInTheDocument()
    expect(screen.getByText('Igualdade usa o índice.')).toBeInTheDocument()
    expect(screen.getByLabelText('Você já tentou esta')).toBeInTheDocument()
  })

  it('shows revealed hints and how many are left', () => {
    renderCard(challengeFixture({ hints: ['Pense no que está guardado no índice.'] }))

    expect(screen.getByText(/Pense no que está guardado/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Pedir dica \(2 de 2\)/ })).toBeEnabled()
  })

  it('suggests a hint before revealing the solution when the student does not know', async () => {
    document.cookie = 'XSRF-TOKEN=t'
    const fetchMock = mockApi({
      'POST /api/challenges/c1/solution': () =>
        challengeFixture({ status: 'SOLUTION_REVEALED', resolution: resolutionFixture }),
    })
    renderCard()

    await userEvent.click(screen.getByRole('button', { name: 'Não sei' }))
    expect(screen.getByText('Quer ver a solução comentada?')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ver uma dica' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Mostrar a solução' }))

    expect(fetchMock).toHaveBeenCalledWith('/api/challenges/c1/solution', expect.objectContaining({ method: 'POST' }))
  })

  it('after the solution: encourages without penalty and explains every option', () => {
    renderCard(challengeFixture({ status: 'SOLUTION_REVEALED', resolution: resolutionFixture }))

    expect(screen.getByText(/Tudo bem não saber/)).toBeInTheDocument()
    expect(screen.getByText('Solução comentada')).toBeInTheDocument()
    expect(screen.getByText('A expressão impede a busca.')).toBeInTheDocument()
    expect(screen.getByText(/qualquer menção à coluna/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Responder' })).not.toBeInTheDocument()
    screen.getAllByRole('radio').forEach((radio) => expect(radio).toBeDisabled())
  })

  it('celebrates a correct answer and mentions hints used', () => {
    renderCard(challengeFixture({ status: 'SOLVED', hints: ['Uma dica'], resolution: resolutionFixture }))

    expect(screen.getByText('Isso mesmo! (com 1 dica)')).toBeInTheDocument()
  })
})
