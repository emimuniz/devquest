import { UserRound } from 'lucide-react'
import { ProfileForm } from '@/features/profile/profile-form'
import { GameOverlay } from './game-overlay'

export function ProfileSheet({ onClose }: { onClose: () => void }) {
  return (
    <GameOverlay title="Ficha do aluno" icon={<UserRound className="size-4 shrink-0" aria-hidden />} onClose={onClose}>
      <ProfileForm />
    </GameOverlay>
  )
}
