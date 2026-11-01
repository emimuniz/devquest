import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, renderAt } from '@/test/render'
import { LoginPage } from './login-page'

describe('LoginPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows the generic error from the server when credentials are wrong', async () => {
    document.cookie = 'XSRF-TOKEN=t'
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url === '/api/me' ? jsonResponse(undefined, 401) : jsonResponse({ detail: 'E-mail ou senha inválidos.' }, 401),
      ),
    )
    renderAt('/entrar', [{ path: '/entrar', element: <LoginPage /> }])

    await userEvent.type(screen.getByLabelText('E-mail'), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'senha-errada-000')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha inválidos.')
  })

  it('redirects to Today after a successful login', async () => {
    document.cookie = 'XSRF-TOKEN=t'
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url === '/api/me'
          ? jsonResponse(undefined, 401)
          : jsonResponse({ id: '1', email: 'ana@example.com', displayName: 'Ana' }),
      ),
    )
    renderAt('/entrar', [
      { path: '/entrar', element: <LoginPage /> },
      { path: '/', element: <p>Tela Hoje</p> },
    ])

    await userEvent.type(screen.getByLabelText('E-mail'), 'ana@example.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'senha-segura-123')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByText('Tela Hoje')).toBeInTheDocument()
  })
})
