export type TechnicalLevel = 'BEGINNER' | 'JUNIOR' | 'MID' | 'SENIOR'
export type ProgrammingLanguage = 'JAVA' | 'KOTLIN' | 'TYPESCRIPT' | 'JAVASCRIPT' | 'PYTHON' | 'GO' | 'CSHARP'
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD'
export type MissionState = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED'

export type Me = {
  id: string
  email: string
  displayName: string
  technicalLevel: TechnicalLevel
  preferredLanguage: ProgrammingLanguage
  dailyMinutes: number
  goals: string | null
}

export type MissionSummary = {
  id: string
  title: string
  objective: string
  trackId: string
  trackTitle: string
  conceptTitle: string
  estimatedMinutes: number
  difficulty: Difficulty
  stepCount: number
  state: MissionState
  currentStep: number
}

export type SourceType = 'OFFICIAL_DOCS' | 'ARTICLE' | 'X_POST' | 'REPOSITORY' | 'BOOK' | 'RESEARCH'
export type ValidationStatus = 'UNVERIFIED' | 'VERIFIED' | 'DISPUTED'

export type Source = {
  title: string
  author: string | null
  url: string
  type: SourceType
  publishedOn: string | null
  accessedOn: string
  validationStatus: ValidationStatus
}

export type MissionDetail = {
  mission: MissionSummary
  sources: Source[]
}

export type StepKind = 'CURIOSITY' | 'EXPLANATION' | 'INTERNALS' | 'EXPERIMENT' | 'CHALLENGE' | 'FEEDBACK' | 'SUMMARY'
export type ClaimKind = 'FACT' | 'INTERPRETATION' | 'OPINION' | 'HYPOTHETICAL'
export type ChallengeStatus = 'OPEN' | 'SOLVED' | 'SOLUTION_REVEALED'

export type Challenge = {
  id: string
  format: string
  difficulty: Difficulty
  objective: string
  prompt: string
  options: { key: string; text: string }[]
  hintsTotal: number
  hints: string[]
  attempts: { option: string; correct: boolean; explanation: string; afterSolution: boolean }[]
  status: ChallengeStatus
  resolution: {
    criteria: string
    solution: string
    commonMistakes: string
    options: { key: string; correct: boolean; explanation: string }[]
  } | null
}

export type Step = {
  position: number
  kind: StepKind
  title: string
  body: string
  claimKind: ClaimKind
  sources: { title: string; url: string }[]
  challenge: Challenge | null
}

export type StepStatus = 'LOCKED' | 'AVAILABLE' | 'DONE'
export type NextStepType = 'LESSON' | 'EXAM' | 'PROJECT' | 'DONE'

export type LevelView = {
  id: string
  position: number
  title: string
  description: string
  passScore: number
  status: 'LOCKED' | 'IN_PROGRESS' | 'COMPLETED'
  lessons: { missionId: string; title: string; completed: boolean; quizBestScore: number | null }[]
  exam: { status: StepStatus; bestScore: number | null; attempts: number; questionCount: number }
  project: { id: string; title: string; status: StepStatus } | null
}

export type NextStep = { type: NextStepType; levelId: string | null; missionId: string | null }

export type Today = {
  displayName: string
  mission: MissionSummary | null
  level: LevelView | null
  next: NextStep
}

export type Journey = { levels: LevelView[]; next: NextStep }

export type Attempt = {
  id: string
  kind: 'QUIZ' | 'EXAM'
  submitted: boolean
  score: number | null
  passed: boolean | null
  passScore: number
  questions: {
    id: string
    prompt: string
    options: { key: string; text: string }[]
    chosen: string | null
    correctOption: string | null
    explanation: string | null
  }[]
}

export type ProjectDetail = {
  id: string
  title: string
  brief: string
  requirements: string[]
  questions: string[]
  status: StepStatus
  submission: { repoUrl: string; answers: string[]; submittedAt: string } | null
}

export const levelLabels: Record<TechnicalLevel, string> = {
  BEGINNER: 'Iniciante',
  JUNIOR: 'Júnior',
  MID: 'Pleno',
  SENIOR: 'Sênior',
}

export const languageLabels: Record<ProgrammingLanguage, string> = {
  JAVA: 'Java',
  KOTLIN: 'Kotlin',
  TYPESCRIPT: 'TypeScript',
  JAVASCRIPT: 'JavaScript',
  PYTHON: 'Python',
  GO: 'Go',
  CSHARP: 'C#',
}

export const difficultyLabels: Record<Difficulty, string> = {
  EASY: 'Fácil',
  MEDIUM: 'Média',
  HARD: 'Difícil',
}

export const sourceTypeLabels: Record<SourceType, string> = {
  OFFICIAL_DOCS: 'Documentação oficial',
  ARTICLE: 'Artigo',
  X_POST: 'Publicação no X',
  REPOSITORY: 'Repositório',
  BOOK: 'Livro',
  RESEARCH: 'Pesquisa',
}

export const validationLabels: Record<ValidationStatus, string> = {
  VERIFIED: 'Verificada',
  UNVERIFIED: 'Não verificada',
  DISPUTED: 'Contestada',
}

export const stepKindLabels: Record<StepKind, string> = {
  CURIOSITY: 'Curiosidade',
  EXPLANATION: 'Explicação',
  INTERNALS: 'Por baixo dos panos',
  EXPERIMENT: 'Experimento',
  CHALLENGE: 'Desafio',
  FEEDBACK: 'Alternativas',
  SUMMARY: 'Resumo',
}

export const claimLabels: Record<ClaimKind, string> = {
  FACT: 'Fato documentado',
  INTERPRETATION: 'Interpretação',
  OPINION: 'Opinião',
  HYPOTHETICAL: 'Cenário fictício',
}

/** Nota no formato brasileiro: 7,5. */
export const formatScore = (score: number) => score.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
