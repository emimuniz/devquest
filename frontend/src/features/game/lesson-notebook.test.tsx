import { useState } from 'react'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { mockApi, renderAt } from '@/test/render'
import { missionFixture, stepsFixture, todayFixture } from '@/test/fixtures'
import { GameHud } from './game-hud'
import { LessonNotebook } from './lesson-notebook'

function Desk() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <GameHud location="Pátio" onOpen={() => setOpen(true)} />
      {open && <LessonNotebook missionId="m1" onClose={() => setOpen(false)} />}
    </>
  )
}

it('resumes the saved step when reopening a cached notebook', async () => {
  document.cookie = 'XSRF-TOKEN=t'
  let mission = { ...missionFixture, currentStep: 1 }
  mockApi({
    'GET /api/today': () => todayFixture({ mission }),
    'GET /api/missions/m1': () => ({ mission, sources: [] }),
    'POST /api/missions/m1/start': () => mission,
    'GET /api/missions/m1/steps': () => stepsFixture(),
    'GET /api/missions/m1/quiz': () => new Response(null, { status: 404 }),
    'PUT /api/missions/m1/progress': () => (mission = { ...mission, currentStep: 2 }),
  })
  try {
    renderAt('/', [{ path: '/', element: <Desk /> }])
    await userEvent.click(await screen.findByRole('button', { name: 'Continuar aula' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Próxima' }))
    await screen.findByText('Previsão')
    await userEvent.keyboard('{Escape}')
    await userEvent.click(screen.getByRole('button', { name: 'Continuar aula' }))
    expect(await screen.findByText('Previsão')).toBeInTheDocument()
  } finally {
    vi.unstubAllGlobals()
  }
})
