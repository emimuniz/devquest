import { TILE, type WorldDefinition, type WorldId } from './map'

const HELENA = {
  id: 'helena',
  kind: 'npc' as const,
  name: 'Profª Helena',
  look: { hair: '#4a2f22', shirt: '#2f6f73', pants: '#3a3046', skin: '#c68a5e' },
  lines: [
    'Bem-vindo à sala de Bancos de Dados! Sente-se onde quiser.',
    'Aqui ninguém decora resposta: a gente investiga por que as coisas funcionam.',
  ],
  action: 'today-mission' as const,
}

/** Pátio da Escola Técnica, o primeiro contexto da jornada. */
const PATIO: WorldDefinition = {
  id: 'patio',
  location: 'Escola Técnica · Pátio',
  defaultSpawn: 'inicio',
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TT.T.T.T.T.T.T.T.T.T.T.T.T.T.T.T',
    'T..HHHHHHHHH........JJJJJJJJJ..T',
    'T..HHHHHHHHH........JJJJJJJJJ..T',
    'T..HHHHHHHHH........JJJJJJJJJ..T',
    'T..HHHHHHHHH........JJJJJJJJJ..T',
    'T..HHHHDHHHH........JJJJJJJJJ..T',
    'T..bbl.a.lbb........bbl,,4,bb..T',
    'T......,.....F....F.....,......T',
    'T..FF..,................,......T',
    'T......,,,,,,,,,,,,,,,,,,......T',
    'T......,................,...F..T',
    'T...B..,...2..WWW.......,..B...T',
    'T......,......WWW.......,....T.T',
    'T.T....,...F.......F....,......T',
    'T......,,,,,,,,,,,,,,,,,,......T',
    'T..TT........l.,.l.............T',
    'T..T....T......,........3.F....T',
    'T....F.........,............T..T',
    'T.........T....@.....T.........T',
    'T..............,5..............T',
    'TTTTTTTTTTTTTTT,TTTTTTTTTTTTTTTT',
  ],
  buildings: {
    H: { style: 'school', name: 'Sala de Bancos de Dados' },
    J: { style: 'lab', name: 'Laboratório de Projetos' },
  },
  markers: {
    '@': { type: 'spawn', ground: TILE.PATH, id: 'inicio' },
    a: { type: 'spawn', ground: TILE.PATH, id: 'porta-sala' },
    D: { type: 'portal', ground: TILE.PATH, to: 'sala-bancos', spawn: 'entrada', label: 'Sala de Bancos de Dados' },
    '2': {
      type: 'interactable',
      ground: TILE.GRASS,
      interactable: {
        id: 'zeca',
        kind: 'npc',
        name: 'Zeca, zelador',
        look: { hair: '#b8b8b8', shirt: '#8a5a32', pants: '#3d4a5c', skin: '#e0b48c' },
        lines: [
          'Chegou agora? Ande com as setas ou WASD. Para conversar, chegue perto e aperte E.',
          'A Profª Helena dá aula naquele prédio de telhado vermelho. É só entrar pela porta.',
          'Com pressa? O botão "Aula de hoje", lá em cima, abre seu caderno direto. Sua ficha de aluno também fica por lá.',
        ],
      },
    },
    '3': {
      type: 'interactable',
      ground: TILE.GRASS,
      interactable: {
        id: 'bia',
        kind: 'npc',
        name: 'Bia, colega',
        look: { hair: '#c0392b', shirt: '#8e5bb5', pants: '#34495e', skin: '#f1c9a5' },
        lines: [
          'Ouvi dizer que dá para estudar em dupla por aqui: um explica, o outro desafia.',
          'Mas o laboratório ainda está em obras. Quando abrir, vou querer um duelo de consultas SQL!',
        ],
      },
    },
    '4': {
      type: 'interactable',
      ground: TILE.PATH,
      interactable: {
        id: 'placa-laboratorio',
        kind: 'sign',
        name: 'Laboratório de Projetos',
        lines: ['Em obras. Aqui as duplas vão construir projetos juntas.'],
      },
    },
    '5': {
      type: 'interactable',
      ground: TILE.GRASS,
      interactable: {
        id: 'placa-saida',
        kind: 'sign',
        name: 'Rumo à cidade',
        lines: ['Próximo contexto da jornada: o Estágio. Caminho em construção.'],
      },
    },
  },
}

/** Sala de aula de Bancos de Dados (interior). */
const SALA_BANCOS: WorldDefinition = {
  id: 'sala-bancos',
  location: 'Escola Técnica · Sala de Bancos de Dados',
  defaultSpawn: 'entrada',
  rows: [
    'XXXXXXXXXXXXXXXX',
    'X##############X',
    'X####LLLL######X',
    'Xp_____1______pX',
    'X______________X',
    'X__d_d____d_d__X',
    'X_____rrrr_____X',
    'X__d_d_rr_d_d__X',
    'X______________X',
    'Xp_____e______pX',
    'XXXXXXXEXXXXXXXX',
  ],
  markers: {
    e: { type: 'spawn', ground: TILE.FLOOR, id: 'entrada' },
    E: { type: 'portal', ground: TILE.FLOOR, to: 'patio', spawn: 'porta-sala', label: 'Pátio' },
    '1': { type: 'interactable', ground: TILE.FLOOR, interactable: HELENA },
  },
}

export const WORLDS: Record<WorldId, WorldDefinition> = {
  patio: PATIO,
  'sala-bancos': SALA_BANCOS,
}

export const START_WORLD: WorldId = 'patio'
