import { TILE, type Interactable, type Marker, type WorldDefinition, type WorldId } from './map'

function npc(person: Omit<Interactable, 'kind'>, ground: typeof TILE.GRASS | typeof TILE.FLOOR = TILE.GRASS): Marker {
  return { type: 'interactable', ground, interactable: { ...person, kind: 'npc' } }
}

const PATIO: WorldDefinition = {
  id: 'patio',
  location: 'Pátio da escola',
  defaultSpawn: 'inicio',
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TT.T.T.T.T.T.T.T.T.T.T.T.T.T.T.T',
    'T..HHHHHHHHH.T.T.TT.JJJJJJJJJ.TT',
    'TT.HHHHHHHHH..T.T...JJJJJJJJJ..T',
    'T..HHHHHHHHH.T...TT.JJJJJJJJJ.TT',
    'TT.HHHHHHHHH..bFb...JJJJJJJJJ..T',
    'T..HHHHDHHHH.F...F..JJJJKJJJJ.TT',
    'T.Fbbl,a,lbb..B.B...bbl,c,lbbF.T',
    'TT.....,....F.....F.....,....TTT',
    'T..FF..,,,,,,,,,,,,,,,,,,..FF..T',
    'T..bb..,,,,,,,.....,,,,,,..bb..T',
    'TT.....,.....F.....F....,.....TT',
    'T...B..,...2..WWW...6...,..B...T',
    'TT.....,......WWW.......,.....TT',
    'T.T....,...F.......F....,....T.T',
    'T......,,,,,,,,@,,,,,,,,,..F...T',
    'T..TT..,...F.,,,,,.F..3.,...T..T',
    'TT.b.F..T....l.,.l....F..TT..b.T',
    'T..F...T..b....,.5..b...T..F...T',
    'TT..TT...T..F..,.....T...TT..TTT',
    'TTTT...TT..T...,....T.TT...TT..T',
    'TTTTTTTTTTTTTTT,TTTTTTTTTTTTTTTT',
  ],
  buildings: {
    H: { style: 'school', name: 'Escola' },
    J: { style: 'lab', name: 'Laboratório' },
  },
  markers: {
    '@': { type: 'spawn', ground: TILE.PATH, id: 'inicio' },
    a: { type: 'spawn', ground: TILE.PATH, id: 'porta-sala' },
    c: { type: 'spawn', ground: TILE.PATH, id: 'porta-lab' },
    D: { type: 'portal', ground: TILE.PATH, to: 'sala-bancos', spawn: 'entrada', label: 'Escola' },
    K: { type: 'portal', ground: TILE.PATH, to: 'laboratorio', spawn: 'entrada', label: 'Laboratório' },
    '2': npc({
      id: 'zeca',
      name: 'Zeca, zelador',
      look: 'zeca',
      lines: [
        'Opa! Cuido do jardim e ajudo quem se perde por aqui. Clique numa porta ou vá até ela com as setas.',
        'O prédio do relógio é a escola. Lá a professora Helena cuida das suas aulas, provas e projetos.',
        'Quer praticar? No laboratório de telhado azul tem dois robôs que vivem errando o próprio código. Eles adoram um duelo!',
      ],
    }),
    '3': npc({
      id: 'bia',
      name: 'Bia, colega',
      duel: 'sql',
      look: 'bia',
      lines: [
        'Preciso organizar os livros da escola. Duvido que você acerte mais consultas SQL do que eu! Vamos jogar?',
      ],
    }),
    '6': npc({
      id: 'luna',
      name: 'Profª Luna',
      duel: 'logic',
      look: 'luna',
      lines: [
        'Dou aula de lógica aqui no jardim. Para descobrir o que um programa faz, acompanhe o valor de cada variável, linha por linha.',
        'Se eu tinha duas sementes e plantei uma, sobraram quantas? Agora vamos fazer o mesmo raciocínio em Java.',
      ],
    }),
    '5': {
      type: 'interactable',
      ground: TILE.GRASS,
      interactable: {
        id: 'placa-saida',
        kind: 'sign',
        name: 'Guia do pátio',
        lines: [
          'Esquerda — aulas com Helena. Direita — robôs do professor Ravi. No jardim, Luna ensina lógica e Bia treina SQL.',
          'O caminho ao sul leva à cidade e ao estágio. Ainda está em construção.',
        ],
      },
    },
  },
}

const exit: Marker = { type: 'spawn', ground: TILE.FLOOR, id: 'entrada' }

const SALA_BANCOS: WorldDefinition = {
  id: 'sala-bancos',
  location: 'Sala de aula',
  defaultSpawn: 'entrada',
  rows: [
    'XXXXXXXXXXXXXXXX',
    'X##############X',
    'X####LLLLLL####X',
    'Xp_____1______pX',
    'X_____rrrr_____X',
    'X__d_drrrrd_d__X',
    'X_____rrrr_____X',
    'X__d_drrrrd_d__X',
    'X_____rerr_____X',
    'Xp____________pX',
    'XXXXXXXEXXXXXXXX',
  ],
  markers: {
    e: exit,
    E: { type: 'portal', ground: TILE.FLOOR, to: 'patio', spawn: 'porta-sala', label: 'Pátio' },
    '1': npc(
      {
        id: 'helena',
        name: 'Profª Helena',
        action: 'today-mission',
        look: 'helena',
        lines: [
          'Boas-vindas à escola! Vamos de Java até bancos de dados, uma aula por vez.',
          'Abra seu caderno e investigue por que cada solução funciona. Dá para voltar depois de onde parou.',
        ],
      },
      TILE.FLOOR,
    ),
  },
}

const LAB: WorldDefinition = {
  id: 'laboratorio',
  location: 'Laboratório',
  defaultSpawn: 'entrada',
  rows: [
    'XXXXXXXXXXXXXXXX',
    'X##############X',
    'X##############X',
    'Xp_d___1____d_pX',
    'X______________X',
    'X__2___rr___3__X',
    'X_rrr__rr__rrr_X',
    'X______rr______X',
    'X_dd___er___dd_X',
    'Xp____________pX',
    'XXXXXXXEXXXXXXXX',
  ],
  markers: {
    e: exit,
    E: { type: 'portal', ground: TILE.FLOOR, to: 'patio', spawn: 'porta-lab', label: 'Pátio' },
    '1': npc(
      {
        id: 'ravi',
        name: 'Prof. Ravi',
        duel: 'arrays',
        look: 'ravi',
        lines: [
          'Construí estes robôs para praticar Java. À esquerda, Bit treina repetições. À direita, Ada explora métodos.',
          'Meu desafio é sobre arrays. Imagine uma estante com três nichos numerados a partir de zero. O último tem o número 2. Vamos testar?',
        ],
      },
      TILE.FLOOR,
    ),
    '2': npc(
      {
        id: 'bit',
        name: 'Bit',
        duel: 'loops',
        look: 'bit',
        lines: [
          'Bip! Meus motores rodam em laços. Conte quantas vezes cada bloco roda antes de eu perder um parafuso.',
        ],
      },
      TILE.FLOOR,
    ),
    '3': npc(
      {
        id: 'ada',
        name: 'Ada',
        duel: 'methods',
        look: 'ada',
        lines: ['Meu sensor lê métodos de Java. Será que você consegue prever o retorno deles antes de mim?'],
      },
      TILE.FLOOR,
    ),
  },
}

export const WORLDS: Record<WorldId, WorldDefinition> = {
  patio: PATIO,
  'sala-bancos': SALA_BANCOS,
  laboratorio: LAB,
}

export const START_WORLD: WorldId = 'patio'
