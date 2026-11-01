import type { Attempt, Challenge, LevelView, MissionSummary, Step, Today } from '@/lib/types'

export const missionFixture: MissionSummary = {
  id: 'm1',
  title: 'A consulta que levava 4 segundos',
  objective: 'Explicar índices B-tree.',
  trackId: 't1',
  trackTitle: 'Bancos de dados',
  conceptTitle: 'Índices B-tree',
  estimatedMinutes: 20,
  difficulty: 'EASY',
  stepCount: 3,
  state: 'IN_PROGRESS',
  currentStep: 0,
}

export function challengeFixture(overrides: Partial<Challenge> = {}): Challenge {
  return {
    id: 'c1',
    format: 'SQL_ANALYSIS',
    difficulty: 'EASY',
    objective: 'Reconhecer uso de índice.',
    prompt: 'Qual consulta **não** usa o índice?',
    options: [
      { key: 'a', text: '`cliente_id = 42`' },
      { key: 'b', text: '`cliente_id + 1 = 43`' },
    ],
    hintsTotal: 2,
    hints: [],
    attempts: [],
    status: 'OPEN',
    resolution: null,
    ...overrides,
  }
}

export const resolutionFixture: Challenge['resolution'] = {
  criteria: 'Comparar a coluna indexada.',
  solution: 'A **b** aplica uma expressão à coluna.',
  commonMistakes: 'Achar que qualquer menção à coluna usa o índice.',
  options: [
    { key: 'a', correct: false, explanation: 'Igualdade usa o índice.' },
    { key: 'b', correct: true, explanation: 'A expressão impede a busca.' },
  ],
}

export function stepsFixture(challenge: Challenge = challengeFixture()): Step[] {
  return [
    { position: 1, kind: 'CURIOSITY', title: 'Uma consulta, dois tempos', body: 'Por que ficou rápido?', claimKind: 'HYPOTHETICAL', sources: [], challenge: null },
    { position: 2, kind: 'EXPERIMENT', title: 'Previsão', body: 'Faça sua previsão.', claimKind: 'HYPOTHETICAL', sources: [], challenge },
    {
      position: 3,
      kind: 'SUMMARY',
      title: 'O que levar',
      body: '- Índices guardam valores em ordem.',
      claimKind: 'INTERPRETATION',
      sources: [{ title: 'Docs', url: 'https://www.postgresql.org/docs/18/indexes-intro.html' }],
      challenge: null,
    },
  ]
}

export function levelFixture(overrides: Partial<LevelView> = {}): LevelView {
  return {
    id: 'l1',
    position: 1,
    title: 'Nível 1 · Primeiros passos em Java',
    description: 'Do zero.',
    passScore: 7,
    status: 'IN_PROGRESS',
    lessons: [
      { missionId: 'm1', title: 'Seu primeiro programa', completed: true, quizBestScore: 7.5 },
      { missionId: 'm2', title: 'Guardando valores', completed: false, quizBestScore: null },
    ],
    exam: { status: 'LOCKED', bestScore: null, attempts: 0, questionCount: 10 },
    project: { id: 'p1', title: 'Projeto do Nível 1', status: 'LOCKED' },
    ...overrides,
  }
}

export function todayFixture(overrides: Partial<Today> = {}): Today {
  return {
    displayName: 'Ana',
    mission: { ...missionFixture, state: 'NOT_STARTED' },
    level: levelFixture(),
    next: { type: 'LESSON', levelId: 'l1', missionId: 'm1' },
    ...overrides,
  }
}

export function attemptFixture(overrides: Partial<Attempt> = {}): Attempt {
  return {
    id: 'a1',
    kind: 'QUIZ',
    submitted: false,
    score: null,
    passed: null,
    passScore: 7,
    questions: [
      { id: 'q1', prompt: 'Quanto vale `7 / 2`?', options: [{ key: 'a', text: '3' }, { key: 'b', text: '3.5' }], chosen: null, correctOption: null, explanation: null },
      { id: 'q2', prompt: 'Qual tipo guarda texto?', options: [{ key: 'a', text: '`String`' }, { key: 'b', text: '`int`' }], chosen: null, correctOption: null, explanation: null },
    ],
    ...overrides,
  }
}
