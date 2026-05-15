import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: '大厅', icon: '🏰' },
  { to: '/habits', label: '习惯', icon: '⭐' },
  { to: '/journal', label: '日记', icon: '📖' },
  { to: '/quests', label: '任务', icon: '⚔️' },
  { to: '/backpack', label: '背包', icon: '🎒' },
]

export default function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-rpg-surface pixel-border-sm z-40">
      <div className="flex justify-around py-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex flex-col items-center px-2 py-1 rounded transition-all ${
                isActive ? 'text-rpg-gold' : 'text-rpg-text/50'
              }`
            }
          >
            <span className="text-lg">{link.icon}</span>
            <span className="font-pixel text-[8px]">{link.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
