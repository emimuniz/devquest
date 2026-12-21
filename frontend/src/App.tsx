import { lazy, Suspense } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { LoadingState } from '@/components/query-state'
import { LoginPage } from '@/features/auth/login-page'
import { RegisterPage } from '@/features/auth/register-page'
import { RequireAuth } from '@/features/auth/require-auth'
import { ApiError } from '@/lib/api'

// Carregado sob demanda: as telas de entrada e cadastro não baixam o motor do jogo.
const GamePage = lazy(() => import('@/features/game/game-page'))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Erros 4xx não melhoram tentando de novo.
      retry: (count, error) => !(error instanceof ApiError && error.status >= 400 && error.status < 500) && count < 2,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/entrar" element={<LoginPage />} />
          <Route path="/cadastro" element={<RegisterPage />} />
          <Route element={<RequireAuth />}>
            <Route
              index
              element={
                <Suspense fallback={<LoadingState label="Abrindo a escola…" />}>
                  <GamePage />
                </Suspense>
              }
            />
          </Route>
          {/* Endereços antigos do modo painel (/jogo, /perfil, /missoes/...) levam à escola. */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
