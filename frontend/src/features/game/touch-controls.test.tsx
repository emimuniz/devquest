import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { GameBridge } from './game-bridge'
import { TouchControls } from './touch-controls'

describe('TouchControls', () => {
  it('moves while a direction is held and stops on release', () => {
    const bridge = new GameBridge()
    render(<TouchControls bridge={bridge} />)

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Andar para a esquerda' }))
    expect(bridge.stick).toEqual({ x: -1, y: 0 })
    fireEvent.pointerUp(screen.getByRole('button', { name: 'Andar para a esquerda' }))
    expect(bridge.stick).toEqual({ x: 0, y: 0 })
  })

  it('interacts with the action button', () => {
    const bridge = new GameBridge()
    const onAction = vi.fn()
    bridge.action.on(onAction)
    render(<TouchControls bridge={bridge} />)

    fireEvent.click(screen.getByRole('button', { name: 'Interagir' }))
    expect(onAction).toHaveBeenCalled()
  })
})
