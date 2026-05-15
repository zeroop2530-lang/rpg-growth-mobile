import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  className?: string
  rarity?: string
}

export default function PixelCard({ children, className = '', rarity }: Props) {
  const rarityClass = rarity ? `rarity-${rarity}` : ''
  return (
    <div className={`pixel-card ${rarityClass} ${className}`}>
      {children}
    </div>
  )
}
