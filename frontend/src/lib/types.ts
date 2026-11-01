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
  state: MissionState
  currentStep: number
}

export type Today = {
  displayName: string
  mission: MissionSummary | null
  progress: {
    completedMissions: number
    currentTrack: { title: string; completedMissions: number; totalMissions: number } | null
  }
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
