interface Props {
  xp: number
  xpToNext: number
}

export default function XPBar({ xp, xpToNext }: Props) {
  const pct = Math.min(100, (xp / xpToNext) * 100)

  return (
    <div className="flex items-center gap-2">
      <span className="font-pixel text-[10px] text-rpg-xp">★</span>
      <div className="w-24 h-2 pixel-border-sm bg-rpg-bg overflow-hidden">
        <div
          className="h-full bg-rpg-xp transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="font-pixel text-[8px] text-rpg-text/50">{xp}/{xpToNext}</span>
    </div>
  )
}
