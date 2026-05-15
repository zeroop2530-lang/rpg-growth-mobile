import { type ButtonHTMLAttributes } from 'react'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'gold' | 'red' | 'green'
}

const variants = {
  default: 'bg-rpg-surface text-rpg-text',
  gold: 'bg-rpg-gold text-rpg-bg',
  red: 'bg-rpg-hp text-white',
  green: 'bg-rpg-uncommon text-rpg-bg',
}

export default function PixelButton({ variant = 'default', className = '', children, ...props }: Props) {
  return (
    <button
      className={`pixel-btn ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
