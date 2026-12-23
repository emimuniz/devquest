import type { DuelId } from './duels'

export const lessons = {
  binary: {
    target: 13,
    note: 'Com uma luz há dois sinais possíveis. Cada luz extra dobra as combinações. Com quatro, conte de 0000 a 1111, incluindo o zero.',
    goal: 'Acenda as luzes para enviar o número 13.',
    tip: 'Cada luz ligada vale o peso indicado. Some só os pesos acesos. Um bit ligado vale 1 na escrita binária, e um apagado vale 0.',
    result: 'Sinal recebido! 1101 em binário vale 8 + 4 + 1. Para enviar 5, bastaria apagar a luz de peso 8.',
  },
  css: {
    target: 2,
    note: 'gap define a distância mínima entre vizinhos. Em uma linha horizontal, align-items move os quadros na vertical. Ao usar flex-direction: column, os eixos trocam de papel.',
    goal: 'Deixe um quadro em cada ponta e um no centro.',
    tip: 'Flexbox organiza os itens de um grupo. Nesta parede, justify-content distribui a sobra na horizontal. Experimente os valores e observe os espaços.',
    result:
      'Exposição pronta! space-between distribui a sobra entre os vizinhos. Em uma coluna, a mesma regra distribuiria os quadros na vertical.',
  },
  git: {
    target: 3,
    note: 'git status mostra o que está preparado. Se você editar mapa.txt depois de git add, repita git add mapa.txt para incluir a última edição no commit.',
    goal: 'Prepare o mapa, registre a versão e envie ao Jun.',
    tip: 'Imagine uma encomenda. Com add você seleciona o conteúdo, com commit guarda uma versão local e com push envia os commits. Aqui tudo é simulado.',
    result:
      'Mapa entregue! O histórico local continua no computador. O Jun já pode buscar a versão enviada ao servidor.',
  },
  python: {
    target: 4,
    note: 'Em cestas = [4, 6], a primeira cesta é cestas[0]. Depois de cestas.append(2), len(cestas) vale 3. Experimente somar os valores no papel, um de cada vez.',
    goal: 'Colha exatamente 12 maçãs. Ajuste o número de voltas do laço.',
    tip: 'O for repete o bloco recuado. range(n) gera números de 0 até n − 1. Em cada volta o comando += 3 acrescenta três maçãs à cesta.',
    result: 'Cesta completa! As voltas 0, 1, 2 e 3 somam 3, 6, 9 e 12 maçãs. O limite 4 fica de fora.',
  },
}

export function hasWorkshop(id: DuelId): id is keyof typeof lessons {
  return id in lessons
}
