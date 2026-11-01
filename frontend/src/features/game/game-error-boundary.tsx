import { Component, type ReactNode } from 'react'

type State = { failed: boolean }

/**
 * Se o jogo falhar (WebGL indisponível, erro na cena), explica e oferece recarregar. O botão
 * "Aula de hoje" da barra continua funcionando, então dá para estudar mesmo sem o mapa.
 */
export class GameErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="mx-auto grid max-w-md gap-3 p-8 text-center text-[#fff8e1]">
        <p className="text-lg font-semibold">A escola não conseguiu abrir neste navegador.</p>
        <p className="text-sm opacity-80">
          Seu progresso está salvo. O botão “Aula de hoje”, no topo, abre seu caderno mesmo sem o mapa.
        </p>
        <button onClick={() => window.location.reload()} className="font-semibold underline">
          Tentar abrir de novo
        </button>
      </div>
    )
  }
}
