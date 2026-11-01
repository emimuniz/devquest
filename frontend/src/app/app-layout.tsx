import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Compass, LogOut } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { cn } from 'cn'

const navItems = [
  { to: '/', label: 'Hoje' },
  { to: '/jogo', label: 'Escola' },
  { to: '/perfil', label: 'Perfil' },
]

export function AppLayout() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const logout = useMutation({
    mutationFn: () => api<void>('/auth/logout', { method: 'POST' }),
    onSettled: () => {
      queryClient.clear()
      navigate('/entrar', { replace: true })
    },
  })

  return (
    <div className="min-h-svh">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-md focus:bg-background focus:px-3 focus:py-2"
      >
        Pular para o conteúdo
      </a>
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-4 px-4">
          <span className="flex items-center gap-2 font-semibold text-primary">
            <Compass className="size-5" aria-hidden /> DevQuest
          </span>
          <nav aria-label="Principal" className="flex gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end
                className={({ isActive }) =>
                  cn(
                    'rounded-md px-2.5 py-1.5 text-sm transition-colors hover:bg-muted',
                    isActive ? 'font-medium text-foreground' : 'text-muted-foreground',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
          >
            <LogOut aria-hidden /> Sair
          </Button>
        </div>
      </header>
      <main id="conteudo" className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
        <Outlet />
      </main>
    </div>
  )
}
