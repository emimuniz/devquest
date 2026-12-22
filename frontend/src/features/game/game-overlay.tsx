import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'

type Props = {
  title: string
  icon: ReactNode
  onClose: () => void
  children: ReactNode
}

/**
 * Janela sobre a escola (caderno da aula, ficha do aluno). Esc fecha, mesmo com o foco fora dela.
 */
export function GameOverlay({ title, icon, onClose, children }: Props) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="overlay-titulo"
      className="absolute inset-2 z-10 mx-auto flex max-w-4xl flex-col overflow-hidden rounded-2xl border-[3px] border-[#eab465] bg-background text-foreground shadow-[0_0_0_100vmax_#071b29a6] sm:inset-6"
    >
      <header className="flex items-center gap-2 border-b bg-[#173743] px-4 py-2 text-[#fff8e1]">
        {icon}
        <h2 id="overlay-titulo" className="truncate text-sm font-semibold">
          {title}
        </h2>
        <button
          aria-label="Voltar para a escola"
          onClick={onClose}
          className="ml-auto flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-sm hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#fff8e1]"
        >
          <X className="size-4" aria-hidden /> <span className="hidden sm:inline">Voltar para a escola</span>
        </button>
      </header>
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-6">{children}</div>
      </div>
    </div>
  )
}
