import HPBar from '../rpg/HPBar'
import XPBar from '../rpg/XPBar'
import LevelBadge from '../rpg/LevelBadge'
import { useGameStore } from '../../stores/gameStore'
import { useAuthStore } from '../../stores/authStore'

export default function Header() {
  const { level, xp, xpToNext, hp, maxHp } = useGameStore()
  const { profile, user } = useAuthStore()

  return (
    <header className="pixel-border-sm bg-rpg-surface px-4 py-2 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-4">
        <span className="font-pixel text-sm text-rpg-gold hidden sm:inline">PIXELQUEST</span>
        <LevelBadge level={level} />
        <HPBar hp={hp} maxHp={maxHp} />
        <XPBar xp={xp} xpToNext={xpToNext} />
      </div>
      <div className="flex items-center gap-3">
        <span className="font-pixel text-[10px] text-rpg-text/70 hidden sm:inline">
          {profile?.class_name || 'Teacher'}
        </span>
        <span className="font-mono text-xs text-rpg-text/50 truncate max-w-[120px]">
          {user?.email || profile?.username || ''}
        </span>
      </div>
    </header>
  )
}
