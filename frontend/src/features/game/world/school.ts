import { TILE, type Marker } from './map'

/** Escola Técnica, o primeiro contexto da jornada. Legenda em map.ts. */
export const SCHOOL_ROWS = [
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'T..............................T',
  'T..###########....###########..T',
  'T..#LLLL_____#....#_________#..T',
  'T..#____1____#....#_dd_dd_d_#..T',
  'T..#_d_d_d_d_#....#_________#..T',
  'T..#_________#....#_dd_dd_d_#..T',
  'T..#_d_d_d_d_#....#_________#..T',
  'T..#_________#....#_________#..T',
  'T..#####D#####....#####4#####..T',
  'T....F..,..............,..F....T',
  'T.......,,,,,,,,,,,,,,,,.......T',
  'T...B...,..2..WWW......,...B...T',
  'T.......,.....WWW......,.......T',
  'T.......,,,,,,,,,,,,,,,,.......T',
  'T..TT.....T....,...........T...T',
  'T..F...........,....T...3..T...T',
  'T.....T........@............F..T',
  'T..............,5..............T',
  'TTTTTTTTTTTTTTT,TTTTTTTTTTTTTTTT',
] as const

export const SCHOOL_LOCATION = 'Escola Técnica'

export const SCHOOL_MARKERS: Record<string, Marker> = {
  '@': { type: 'spawn', ground: TILE.PATH },
  '1': {
    type: 'interactable',
    ground: TILE.FLOOR,
    interactable: {
      id: 'helena',
      kind: 'npc',
      name: 'Profª Helena',
      look: { hair: '#3b2a20', shirt: '#2f6f73', pants: '#2b2b38', skin: '#c68a5e' },
      lines: [
        'Bem-vindo à Escola Técnica! Eu cuido das aulas de Bancos de Dados.',
        'Aqui ninguém decora resposta: a gente investiga por que as coisas funcionam.',
      ],
      action: 'today-mission',
    },
  },
  '2': {
    type: 'interactable',
    ground: TILE.PATH,
    interactable: {
      id: 'zeca',
      kind: 'npc',
      name: 'Zeca, zelador',
      look: { hair: '#9a9a9a', shirt: '#7a5230', pants: '#3d4a5c', skin: '#e0b48c' },
      lines: [
        'Chegou agora? Ande com as setas ou WASD. Para conversar, chegue perto e aperte E.',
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
      look: { hair: '#c0392b', shirt: '#8e44ad', pants: '#34495e', skin: '#f1c9a5' },
      lines: [
        'Ouvi dizer que dá para estudar em dupla por aqui: um explica, o outro desafia.',
        'Mas o laboratório ainda está em obras. Quando abrir, vou querer um duelo de consultas SQL!',
      ],
    },
  },
  '4': {
    type: 'interactable',
    ground: TILE.FLOOR,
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
}
