/** Janela aberta sobre a escola. */
export type Overlay =
  | { type: 'lesson'; missionId: string }
  | { type: 'exam'; levelId: string }
  | { type: 'project'; levelId: string }
  | { type: 'report' }
  | { type: 'profile' }
