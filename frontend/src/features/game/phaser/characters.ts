import type { CharacterLook } from '../world/map'
import { canvas, outline, painter, type Painter } from './pixels'

export const CHARACTER_WIDTH = 26
export const CHARACTER_HEIGHT = 38
/** O jogador anda em três direções (espelhando o perfil). NPCs têm repouso e piscada. */
export const CHARACTER_FRAMES = { down: [0, 1, 2], up: [3, 4, 5], side: [6, 7, 8] } as const

type Human = Exclude<CharacterLook, 'bit' | 'ada'>
type Palette = Record<string, string>
const ink = '#21192d'
const base = {
  '#': ink, W: '#fffef6', w: '#e4e6f5', v: '#a2accb', G: '#ffce48', g: '#bf682c',
  Y: '#fff699', T: '#58edf2', t: '#2696af', R: '#e53540', r: '#a41e36', P: '#ff7982',
}

// Cada linha equivale a uma fileira de pixels. O ponto deixa a camada anterior visível.
function stamp(p: Painter, colors: Palette, x: number, y: number, rows: string[]) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] !== '.') p.px(x + i, y + j, colors[row[i]])
    }
  })
}

const peach = { S: '#ffe1c2', s: '#f3af91', d: '#cc7967', b: '#ff938b', m: '#ae394f' }
const caramel = { S: '#e5a273', s: '#c97857', d: '#9c5148', b: '#ec766c', m: '#822d41' }
const cocoa = { S: '#ae6548', s: '#894333', d: '#623035', b: '#d86658', m: '#631e36' }
const chestnut = { H: '#ac6241', h: '#753e2d', a: '#4f2827' }
const denim = { L: '#6682bc', l: '#455d98', k: '#2d3362' }
const leather = { B: '#97543e', j: '#673328', o: '#422333' }
const sneakers = { B: '#ffffff', j: '#cdd9f2', o: '#7c81a9' }

// H/h/a cabelo, J/c/f casaco, L/l/k calça ou saia, B/j/o sapatos, i íris.
const outfits: Record<Human, Palette> = {
  iris: {
    ...caramel, ...sneakers, H:'#f398cf', h:'#984580', a:'#532249',
    J:'#ffafae', c:'#e45579', f:'#993651', L:'#6f5aaf', l:'#584483', k:'#402d60', i:'#357a92',
  },
  nico: {
    ...cocoa,...denim,...leather,...chestnut, J:'#d6ec64', c:'#75bb54', f:'#2e7154', i:'#e3872b',
  },
  sol: {
    ...peach,...leather, H:'#61d7bd', h:'#287182', a:'#203556',
    J:'#ffe366', c:'#ed8630', f:'#994237', L:'#456692', l:'#344978', k:'#252946', i:'#268a7d',
  },
  jun: {
    ...peach,...denim,...sneakers, H:'#dfe3ff', h:'#8c9ac6', a:'#464475',
    J:'#86e9f6', c:'#3286c9', f:'#2b3a88', i:'#774ea2',
  },
  player: {
    ...peach, ...chestnut, ...denim, ...sneakers, A: '#ffbb58',
    J: '#6de1d6', c: '#229da8', f: '#155372', i: '#4983b7',
  },
  zeca: {
    ...peach, ...leather, H: '#fffdf1', h: '#e0deed', a: '#9896af',
    J: '#e6ac67', c: '#a56139', f: '#6c382a', L: '#89809c', l: '#615875', k: '#40374f', i: '#885235',
  },
  luna: {
    ...cocoa, H: '#8067be', h: '#3d326e', a: '#241d4a',
    J: '#ff806c', c: '#ed384b', f: '#982038', L: '#534f84', l: '#3c3560', k: '#292243',
    B: '#82473a', j: '#563036', o: '#361f31', i: '#d88336',
  },
  bia: {
    ...peach, H: '#ffaf50', h: '#f46a2f', a: '#ac3729',
    J: '#e2a3ff', c: '#a15bd5', f: '#5f328f', L: '#c489f4', l: '#9450c7', k: '#60318c',
    B: '#ff6464', j: '#c93351', o: '#7b2340', i: '#279069',
  },
  helena: {
    ...caramel, ...leather, H: '#ae5a40', h: '#6b3230', a: '#402135',
    J: '#73e1b1', c: '#269787', f: '#145069', L: '#645580', l: '#473759', k: '#31263d', i: '#338477',
  },
  ravi: {
    ...cocoa, ...denim, ...sneakers, H: '#6e577d', h: '#3b2b50', a: '#281d38',
    J: '#84c5ff', c: '#3877cd', f: '#284680', i: '#c87237',
  },
}

const cap = [
  '.....PPPRRRrr.....',
  '...RPPPRRRRRRrr...',
  '..RPPRRRRRRRRRrr..',
  '..PRRRRRWWRRRRrr..',
  '.RRRRRRRWWRRRRRrr.',
  '.rrrrrrrrrrrrrrrr.',
]

function face(p: Painter, c: Palette, who: Human, blink: boolean) {
  const paint = (x: number, y: number, rows: string[]) => stamp(p, c, x, y, rows)
  paint(0, 0, [
    '.....SSSSSSss.....',
    '...SSSSSSSSSSss...',
    '..SSSSSSSSSSSSss..',
    '..SSSSSSSSSSSSss..',
    '.sSSSSSSSSSSSSSss.',
    '.sSSSSSSSSSSSSSss.',
    '.sSSSSSSSSSSSSSss.',
    '.ssssssssssssssss.',
    '.sSSSSSSSSSSSSSss.',
    '.sSSSSSSSSSSSSSss.',
    'SssSSSSSSSSSSSsssS',
    'SsSSSSSSSSSSSSSsSs',
    '.sSSSSSSSSSSSSSss.',
    '..sbbSSdSSdSSbbs..',
    '...sSSSSmmSSSSs...',
    '....ssSSSSSSss....',
    '......ssssss......',
  ])

  switch (who) {
    case 'iris':
      paint(-1,-2,[
        '.........GG.........',
        '.....HHHHhhhhh......',
        '...HHHhhhhhhhhhh....',
        '.hHHhhhhhhhhhhhhha..',
        'hHhhhhhhhhhhhhhhhhaa',
        'hhhhhhhhhhhhhhhhhaaa',
        '.aaaaaaaaaaaaaaaaaa.',
        '.hHHhhhhhhaahhhhaa..',
        '.hHhhhhhha..ahhhha..',
        '.hhhhhaa......ahha..',
        '.hhhaa.........aaa..',
        '.haa............aa..',
      ])
      for (const x of [0,16]) paint(x,12,['GG','GY','aG'])
      break
    case 'nico':
      paint(-2,0,[
        '......YYYYYYYYGG......',
        '.....YGGGGGGGGGGg.....',
        '....YGGGYGGGGGGGGg....',
        '....hhhhhhhhhhhhaa....',
        '....aaaaaaaaaaaaaa....',
        '.YYYYGGGGGGGGGGGGGGGg.',
        'GGGGGGGGGGGGGGGGGGGGgg',
        '..ahhhssshsssshhaaah..',
        '..hah..........haaah..',
        '..aa..............aa..',
      ])
      break
    case 'sol':
      paint(0,0,[
        '.....HHhhhhh......',
        '...hHHHhhhhhhha...',
        '..hHHhhhhhhhhhha..',
        '.hHhhhhhhahhhhhha.',
        'hHhhhhhhhaaahhhhha',
        'hhhhhhhha..ahhGGha',
        'hhhhhhaa....ahGGaa',
        'hhhaa........ahhaa',
        'hha............aha',
        'ha..............aa',
      ])
      paint(16,8,['aa..','ahha','ahha','.aha','.ahh','..hh','..aa','..GG','..ha'])
      break
    case 'jun':
      paint(0,-2,[
        '.......RRRR.......',
        '.....PPPRRRRr.....',
        '....PPRRRRRRRrr...',
        '..RPPRRRRRRRRRrr..',
        '.RPRRRRRRRRRRRRrr.',
        '.rrrrrrrrrrrrrrrr.',
        'RPRRRRRRRRRRYYRRrr',
        'RRRRRRRRRRRRGGRRrr',
        '.HHHhhhhaahhhhaaa.',
        '.Hhhhaa..ahh..aha.',
        '.hhaa.....a....aa.',
        '.aa............aa.',
      ])
      break
    case 'player':
      paint(1, 5, [
        'hhhhhhhhhhhhhhaa',
        'aaaaaaaaaaaaaaaa',
        'hhhaasssssssaaha',
        'ahhss........sha',
        'ah............aa',
        '.a............a.',
      ])
      paint(0, 0, cap)
      break
    case 'zeca':
      paint(3, 0, ['..sSSSSSSss.', '.SSSWWSSSSSs', 'SSWWS.......', 'SWW.........'])
      paint(0, 3, [
        '..HH..........hh..',
        '.HHH..........Hha.',
        '.HHhh........Hhha.',
        'HHha..........ahha',
        'Hhh.HHH....HHH.hha',
        'hha............haa',
        'ha..............aa',
      ])
      paint(1, 12, [
        'h..............h',
        'Hh....HHHH....hh',
        '.HHHHHhmmhHHHHh.',
        '..HHHHHHHHHHhh..',
        '...hHHHhhHHhh...',
        '.....hhhhha.....',
      ])
      break
    case 'luna':
      paint(5, -3, ['..HHhh..', '.HHhhha.', '.hhhaaa.', '.YGGGGg.'])
      paint(0, 1, [
        '...hHHHhhhhhhaa...',
        '..hHHhhhhhhhhhaa..',
        '.hHHhhhhhhhhhhhaa.',
        'hHHhhhhhhhhhhhhhaa',
        'YGGGGGGGYGGGGGGGGg',
        'hha....GYG.....aha',
        'hha.....G......aha',
        'hh..............ha',
        'ha..............aa',
      ])
      for (const x of [1, 16]) paint(x, 12, ['Y','G','Y','g'])
      break
    case 'bia':
      paint(0, 0, [
        '.....HHhhhhh......',
        '...hHHHHhhhhhha...',
        '..hHHhhhhhhhhhaa..',
        '.hHHhhhhhhhhhhhaa.',
        '.HHhhhhhhhhhhTTha.',
        'hhhhhhhhhahhhhtaha',
        'hhhhhahha.ahhhhaaa',
        'hhha.aha...ahh.aha',
        'hha...a.....a..sha',
        'ha..............aa',
        'a................a',
      ])
      paint(-3, 4, ['.TTT', '.Ttt', 'hHha', 'Hhha', 'Hhha', 'hhha', 'hhaa', 'haa.', '.a..'])
      paint(17, 4, ['TTT.', 'Ttt.', 'hHhh', 'ahhh', 'ahha', 'ahha', 'aaha', '.aaa', '..a.'])
      break
    case 'helena':
      paint(0, -2, [
        '.......hhhh.......',
        '....hhHHhhhhhh....',
        '..hhHHHhhhhhhhaa..',
        '.hhHHhhhhhahhhhaa.',
        '.hHHhhhhhahhhhhha.',
        'hHHhhhhhhaahhhhhaa',
        'hHhhhhhha..ahhhhaa',
        'hhhhhhha....ahhhaa',
        'hhhhhaa......ahhha',
        'hhhaa.........aaha',
        'hha............aha',
        'ha..............aa',
      ])
      paint(1, 12, ['G..............G', 'Y..............Y'])
      break
    case 'ravi':
      paint(0, -2, [
        '....hh..hhhh......',
        '..hhHHhhhhhhhaa...',
        '.hhHHhhhhhHHhhaah.',
        '.hHhhhHHhhhhhhhha.',
        'hHhhhhhhhhhhhhhhaa',
        'hhhhahhhhhaahhhhha',
        'hhhaaahhaa..aahhaa',
        'hhaa..aa......ahha',
        'hha............aha',
        'ha..aaa....aaa..aa',
        'aa..............aa',
        '.a..............a.',
      ])
      paint(1, 12, ['ah............ha', '.ahh..mWWm..hha.', '..ahhhmmmmhhha..','...ahhhhhhhha...','.....aaaaaa.....'])
      break
  }
  const glasses = who === 'zeca' || who === 'helena'
  if (glasses) paint(1, 9, ['.######..######.', '##....####....##', '.#....#..#....#.', '.#....#..#....#.', '..####....####..'])
  for (const x of [4, 12]) {
    if (!glasses) paint(x, 9, ['aa'])
    paint(x, 10, blink ? ['SS', 'SS', '##'] : ['W#', '##', '#i'])
  }
}

function body(p: Painter, c: Palette, who: Human, stride: number, back: boolean) {
  const skirt = who === 'iris' || who === 'bia' || who === 'luna' || who === 'helena'
  const paint = (x: number, y: number, rows: string[]) => stamp(p, c, x, y, rows)
  const straps = who === 'player'
  for (const side of [-1, 1]) {
    const left = side < 0
    const step = side * stride
    const leg = left ? 4 : 10
    const ankle = 30 + (step < 0 ? -2 : stride ? 1 : 0)
    p.rect(leg, 24, 4, ankle - 24, skirt ? c.S : c.l)
    p.rect(leg + 3, 24, 1, ankle - 24, skirt ? c.s : c.k)
    if (!skirt) p.rect(leg, 25, 1, 3, c.L)
    paint(left ? 3 : 10, ankle, left ? ['.ojjo', 'BBBjo', 'jjjoo'] : ['ojjo.', 'jBBBo', 'oojjj'])

    const arm = left ? 1 : 14
    const hand = 22 + (step < 0 ? 1 : 0) - (step > 0 ? 1 : 0)
    p.rect(arm, 18, 3, hand - 18, c.c)
    p.rect(arm + 2, 18, 1, hand - 18, c.f)
    paint(arm, hand - 1, ['Jcf', 'SSs', 'Ss.'])
    paint(arm, 17, [left ? '.JJ' : 'cc.', 'Jcf'])
    p.rect(left ? 3 : 14, 20, 1, hand - 19, ink)
  }
  paint(4, 16, [
    'fcccsscccf',
    'Jccwwwwccf',
    'JccWWWWccf',
    'JccWWWWccf',
    'JccWWWWccf',
    'cccwwwwccf',
    'fccffffccf',
    '###gGGg###',
    'Lllllllkkk',
    'Llllk#lllk',
  ])
  if (skirt) paint(3, 24, ['.Llllllllk..', '.Lllllllklk.', 'LLllllllklkk', 'kkkkkkkkkkkk'])
  if (who === 'nico') paint(5,17,['Ll....Ll','Ll....Ll','lGllllGl','lkkkkkkl','lLlllllk','lLlllllk','llllllll'])
  if (who === 'sol') paint(4,17,['.......Gg','......Gg','.....Gg','....Gg','...Gg','..Gg','WWWW','WrrW','wwww'])
  if (who === 'jun') paint(4,17,['gggggggggg','GYGGGGGGGg','.....Gg...','.....GG...','.....gg...'])
  if (who === 'helena') paint(6, 17, ['gGGGGg', '.gGGg.', '...Gg.', '...Gg.', '...gg.'])
  if (who === 'ravi') paint(6, 17, ['JccccJ','fJccJf','cfJJfc','WJccJW','WccccW'])
  if (who === 'luna') paint(8, 18, ['YY', 'GG'])
  if (who === 'zeca') paint(11, 19, ['JJf', 'GJf', 'gf.'])
  if (straps) {
    for (const x of [4, 12]) paint(x, 17, ['ga', 'ga', 'ga', 'Gg', 'ga', 'ga'])
  }
  if (back) {
    paint(4, 16, [
      '.aaagGaaa.',
      'aAAAAAAAAa',
      'aAggggggga',
      'agggggggga',
      'ahhhGGhhha',
      'aAggYGggga',
      'aAggggggga',
      'agaaaaaaga',
      'ahggggggha',
      '.aaaaaaaa.',
    ])
  }
}

function profile(p: Painter, c: Palette, stride: number) {
  const paint = (x: number, y: number, rows: string[]) => stamp(p, c, x, y, rows)
  for (const side of [-1, 1]) {
    const step = stride * side
    const leg = step * 3 + 7
    const ankle = 30 + (step < 0 ? -1 : stride ? 1 : 0)
    const fabric = side === 1 ? c.l : c.k
    p.rect(7, 24, 5, 3, fabric)
    p.rect(7 + step * 2, 26, 4, 3, fabric)
    p.rect(leg, 28, 4, ankle - 28, fabric)
    p.rect(leg, 28, 1, ankle - 28, c.k)
    paint(leg, ankle, side === 1 ? ['ojjj..', 'jBBBBj', 'oojjjo'] : ['oooo..', 'ojjjjo', 'oooooo'])
  }
  paint(2, 15, [
    '...aafccccc..',
    '.aaagggccccc.',
    'aAAgaafggcccf',
    'aAggaacfgaccf',
    'aghhaaccggfcf',
    'aGGgaaccccfcf',
    'aAggahccccccf',
    'agggahccccccf',
    'ahhha########',
    '.aaakllllllk.',
  ])
  const arm = 7 - stride * 2
  p.rect(7 - stride, 18, 4, 3, c.c)
  paint(arm, 19, ['Jccf', 'Jccf', 'cccf', 'ffcf', 'sSSs', '.ss.'])
  paint(1, 0, [
    '.....PPPRRRrr....',
    '...RPPPRRRRRRr...',
    '..RPPRRRRRRRRRr..',
    '..PRRRRRRRRRRRr..',
    '.RRRRRRRRRRRRRR..',
    '.rrrrrrrrrrrrrrrrr',
    '.ahhhhhhaaaaaaaaaaa',
    '.hhhHHhhahssssss.',
    '.ahhhhhhaaSSSSSs.',
    '.ahhhhhhaaaSaaSs.',
    '.ahhhhhhSsaSW#Ss.',
    '.aahhhhaSssS##SSs',
    '..ahhhhaasSS#iSs.',
    '...aaaaasSSbbSSs.',
    '.....aasSSSSSmms.',
    '.......ssSSSSss..',
    '........sssss....',
  ])
}

function human(p: Painter, who: Human, frame: number) {
  const c: Palette = { ...base, ...outfits[who] }
  const stride = who !== 'player' || frame % 3 === 0 ? 0 : frame % 3 === 1 ? 1 : -1
  if (frame >= 6) return profile(p, c, stride)
  const back = frame >= 3
  if (who === 'luna' || who === 'helena' || who === 'iris') {
    p.rect(0, 6, 18, 11, c.a)
    p.rect(0, 7, 2, 9, c.h)
    p.rect(15, 7, 2, 9, c.h)
  }
  body(p, c, who, stride, back)
  if (!back) return face(p, c, who, who !== 'player' && frame === 1)
  stamp(p, c, 0, 0, [...cap.slice(0, 3),
    '..PRRRRrrrrRRRrr..',
    '.RRRRRaaaaaaRRRrr.',
    '.rrrrrGGGGGgrrrrr.',
    '.aaaaaaaaaaaaaaaa.',
    '.hHHhhhhhhhhhhhaa.',
    '.hHhhhhhhhhhaahha.',
    '.hhhhahhhhhhaahha.',
    'ShhhhahhhhhhaahhaS',
    'Shhhhahhhhhhaahhas',
    '.ahhhahhhhhhaaaha.',
    '..aahahhhhhhaaaa..',
    '...aaaahhhhaaaa...',
    '.....aaaaaaas.....',
    '.......ssss.......',
  ])
}

function robot(p: Painter, ada: boolean, blink: boolean) {
  const colors = ada ? { ...base, T: '#ff91cd', t: '#ce498c', v: '#a693cf', w: '#efe3ff' } : base
  stamp(p, colors, 0, 9, [
    '........TT........',
    '........Tt........',
    '........##........',
    '.....wwWWwwwv.....',
    '....WWWWWWwwwv....',
    '...WWWWwwwwwwvv...',
    '..WW##########vv..',
    '.vW############vv.',
    'TvW############vvT',
    'Tvv############vvt',
    'Tvv############vvt',
    '.vv############vv.',
    '..vw##########vv..',
    '...wwWWWWwwwvvv...',
    '....vvvvvvvvvv....',
    '......##TT##......',
  ])
  for (const x of [5, 11]) {
    stamp(p, colors, x, 8 + 9, blink ? ['..', 'TT'] : ['WT', 'TT', 'Tt'])
  }
  stamp(p, colors, 7, 19, ['T..T', '.TT.'])
  if (ada) stamp(p, colors, 12, 11, ['Tt..TT', 'TTYYTt', 'tTGGtt', 't....t'])
}

function drawFrame(context: CanvasRenderingContext2D, look: CharacterLook, frame: number) {
  const x = frame * CHARACTER_WIDTH
  const lift = look === 'player' && frame % 3 ? 1 : 0
  const p = painter(context, x + 4, 4 - lift)
  if (look === 'bit' || look === 'ada') robot(p, look === 'ada', frame === 1)
  else human(p, look, frame)
  outline(context, x, 0, CHARACTER_WIDTH, CHARACTER_HEIGHT, ink)
}

export function createCharacterCanvas(look: CharacterLook) {
  const count = look === 'player' ? 9 : 2
  const { element, context } = canvas(CHARACTER_WIDTH * count, CHARACTER_HEIGHT)
  for (let i = 0; i < count; i++) drawFrame(context, look, i)
  return element
}

/** O retrato usa o mesmo quadro do mapa, com o visor dos robôs centralizado. */
export function createPortraitDataUrl(look: CharacterLook): string | undefined {
  try {
    const frame = canvas(CHARACTER_WIDTH, CHARACTER_HEIGHT)
    drawFrame(frame.context, look, 0)
    const { element, context } = canvas(24, 24)
    context.drawImage(frame.element, -1, look === 'bit' || look === 'ada' ? -9 : 0)
    return element.toDataURL()
  } catch {
    // Sem canvas (por exemplo, em testes), o diálogo continua disponível.
    return undefined
  }
}
