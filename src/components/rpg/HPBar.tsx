interface Props {
  hp: number
  maxHp: number
}

export default function HPBar({ hp, maxHp }: Props) {
  const pct = Math.max(0, (hp / maxHp) * 100)

  return (
    <div className="flex items-center gap-2">
      <span className="font-pixel text-[10px] text-rpg-hp">♥</span>
      <div className="w-24 h-3 pixel-border-sm bg-rpg-bg overflow-hidden">
        <div
          className="h-full bg-rpg-hp transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="font-pixel text-[8px] text-rpg-text/70">
        {hp}/{maxHp}
      </span>
    </div>
  )
}
