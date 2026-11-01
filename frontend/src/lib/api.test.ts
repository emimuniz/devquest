import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse } from '@/test/render'
import { api, ApiError } from './api'

describe('api', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    document.cookie = 'XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT'
  })

  it('sends the CSRF cookie value as a header on mutations', async () => {
    document.cookie = 'XSRF-TOKEN=abc123'
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true }))
    vi.stubGlobal('fetch', fetchMock)

    await api('/missions/1/start', { method: 'POST' })

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/missions/1/start')
    expect(init.headers['X-XSRF-TOKEN']).toBe('abc123')
    expect(init.credentials).toBe('same-origin')
  })

  it('fetches a CSRF token first when the cookie is missing', async () => {
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(async () => {
        document.cookie = 'XSRF-TOKEN=fresh'
        return new Response(null, { status: 204 })
      })
      .mockResolvedValueOnce(jsonResponse({}))
    vi.stubGlobal('fetch', fetchMock)

    await api('/auth/login', { method: 'POST', body: {} })

    expect(fetchMock.mock.calls[0][0]).toBe('/api/auth/csrf')
    expect(fetchMock.mock.calls[1][1].headers['X-XSRF-TOKEN']).toBe('fresh')
  })

  it('turns problem details into an ApiError with field errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse({ detail: 'Alguns campos precisam de ajuste.', fieldErrors: { email: 'E-mail inválido.' } }, 400),
      ),
    )

    const error = (await api('/me').catch((e: unknown) => e)) as ApiError

    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(400)
    expect(error.fieldErrors).toEqual({ email: 'E-mail inválido.' })
  })

  it('reports network failures in Portuguese', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(api('/today')).rejects.toThrow('Sem conexão com o servidor')
  })
})
