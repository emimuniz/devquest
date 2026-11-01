import { lazy, Suspense } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes } from 'react-router'
import { AppLayout } from '@/app/app-layout'
import { LoginPage } from '@/features/auth/login-page'
import { RegisterPage } from '@/features/auth/register-page'
import { RequireAuth } from '@/features/auth/require-auth'
import { MissionPage } from '@/features/missions/mission-page'
import { ProfilePage } from '@/features/profile/profile-page'
import { TodayPage } from '@/features/today/today-page'
import { LoadingState } from '@/components/query-state'
import { ApiError } from '@/lib/api'

// Carregado sob demanda: quem usa só o modo painel não baixa o motor do jogo.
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
              path="jogo"
              element={
                <Suspense fallback={<LoadingState label="Abrindo a escola…" />}>
                  <GamePage />
                </Suspense>
              }
            />
            <Route element={<AppLayout />}>
              <Route index element={<TodayPage />} />
              <Route path="missoes/:missionId" element={<MissionPage />} />
              <Route path="perfil" element={<ProfilePage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
