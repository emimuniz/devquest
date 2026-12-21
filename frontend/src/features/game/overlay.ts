import type { DuelId } from './duels'
/** Janela aberta sobre a escola. */
export type Overlay =
  | { type: 'duels'; id?: DuelId }
  | { type: 'lesson'; missionId: string }
  | { type: 'exam'; levelId: string }
  | { type: 'project'; levelId: string }
  | { type: 'report' }
  | { type: 'profile' }
