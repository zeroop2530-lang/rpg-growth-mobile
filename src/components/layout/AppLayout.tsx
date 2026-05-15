import { Outlet, Navigate } from 'react-router-dom'
import Header from './Header'
import Sidebar from './Sidebar'
import MobileNav from './MobileNav'
import LevelUpModal from '../rpg/LevelUpModal'
import { useGameStore } from '../../stores/gameStore'
import { useAuthStore } from '../../stores/authStore'

export default function AppLayout() {
  const { justLeveledUp, level, clearLevelUp } = useGameStore()
  const { user, loading } = useAuthStore()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-rpg-bg">
        <span className="font-pixel text-rpg-gold text-lg animate-pulse">LOADING...</span>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen bg-rpg-bg flex flex-col">
      <Header />
      <div className="flex flex-1 pb-16 md:pb-0">
        <Sidebar />
        <main className="flex-1 p-4 overflow-y-auto max-h-[calc(100vh-56px)]">
          <Outlet />
        </main>
      </div>
      <MobileNav />
      <LevelUpModal open={justLeveledUp} level={level} onClose={clearLevelUp} />
    </div>
  )
}
