interface Props {
  level: number
  className?: string
}

export default function LevelBadge({ level, className = '' }: Props) {
  return (
    <span className={`font-pixel text-xs text-rpg-gold bg-rpg-bg pixel-border-sm px-3 py-1 ${className}`}>
      Lv. {level}
    </span>
  )
}
