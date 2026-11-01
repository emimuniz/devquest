import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { attemptFixture } from '@/test/fixtures'
import { AssessmentForm } from './assessment-form'

describe('AssessmentForm', () => {
  it('collects one answer per question and submits them together', async () => {
    const onSubmit = vi.fn()
    render(<AssessmentForm attempt={attemptFixture()} onSubmit={onSubmit} submitting={false} error={null} />)

    expect(screen.getByRole('button', { name: /Entregar \(0 de 2/ })).toBeDisabled()
    await userEvent.click(screen.getAllByRole('radio')[0])
    await userEvent.click(screen.getAllByRole('radio')[2])
    await userEvent.click(screen.getByRole('button', { name: /Entregar \(2 de 2/ }))

    expect(onSubmit).toHaveBeenCalledWith({ q1: 'a', q2: 'a' })
  })

  it('shows the grade, the correction of each question and lets a failed exam be retaken', async () => {
    const onRetake = vi.fn()
    const graded = attemptFixture({
      kind: 'EXAM',
      submitted: true,
      score: 5,
      passed: false,
      questions: attemptFixture().questions.map((q, i) => ({
        ...q,
        chosen: 'b',
        correctOption: i === 0 ? 'a' : 'b',
        explanation: i === 0 ? 'Divisão inteira descarta a parte decimal.' : 'Texto é String.',
      })),
    })
    render(<AssessmentForm attempt={graded} onSubmit={vi.fn()} submitting={false} error={null} onRetake={onRetake} />)

    expect(screen.getByText(/Nota 5,0 de 10 · mínimo 7,0/)).toBeInTheDocument()
    expect(screen.getByText('Divisão inteira descarta a parte decimal.')).toBeInTheDocument()
    expect(screen.getAllByLabelText('Resposta correta')).toHaveLength(2)
    expect(screen.queryByRole('button', { name: /Entregar/ })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Refazer a prova' }))
    expect(onRetake).toHaveBeenCalled()
  })
})
