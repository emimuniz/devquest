import { Component, type ReactNode } from 'react'
import { Link } from 'react-router'

type State = { failed: boolean }

/**
 * Se o jogo falhar (WebGL indisponível, erro na cena), a pessoa continua podendo estudar.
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
        <p className="text-sm opacity-80">Seu progresso está salvo e o estudo continua no modo painel.</p>
        <Link to="/" className="font-semibold underline">
          Ir para o modo painel
        </Link>
      </div>
    )
  }
}
