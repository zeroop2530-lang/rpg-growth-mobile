import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: '大厅', icon: '🏰' },
  { to: '/habits', label: '习惯', icon: '⭐' },
  { to: '/career', label: '生涯', icon: '📋' },
  { to: '/journal', label: '日记', icon: '📖' },
  { to: '/quests', label: '任务', icon: '⚔️' },
  { to: '/backpack', label: '背包', icon: '🎒' },
  { to: '/chat', label: 'AI', icon: '🤖' },
]

export default function Sidebar() {
  return (
    <nav className="hidden md:flex flex-col w-16 bg-rpg-surface pixel-border-sm py-4 items-center gap-2">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          className={({ isActive }) =>
            `font-pixel text-[9px] w-12 h-12 flex flex-col items-center justify-center gap-0.5 transition-all pixel-border-sm ${
              isActive
                ? 'bg-rpg-gold text-rpg-bg'
                : 'bg-rpg-bg text-rpg-text/60 hover:text-rpg-text hover:bg-rpg-bg/80'
            }`
          }
          title={link.label}
        >
          <span className="text-sm">{link.icon}</span>
          <span className="leading-none">{link.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
