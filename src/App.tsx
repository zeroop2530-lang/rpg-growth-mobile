import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { supabase } from './config/supabase'
import { useAuthStore } from './stores/authStore'
import { useGameStore } from './stores/gameStore'
import AppLayout from './components/layout/AppLayout'

import LoginPage from './pages/Login'
import RegisterPage from './pages/Register'
import Dashboard from './pages/Dashboard'
import HabitsPage from './pages/HabitsPage'
import CareerPage from './pages/CareerPage'
import JournalPage from './pages/JournalPage'
import QuestsPage from './pages/QuestsPage'
import BackpackPage from './pages/BackpackPage'
import ItemDetailPage from './pages/ItemDetailPage'
import ChatPage from './pages/ChatPage'
import SettingsPage from './pages/Settings'

function AuthListener() {
  const { setUser, setProfile, setLoading } = useAuthStore()
  const { setFromProfile } = useGameStore()

  useEffect(() => {
    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      const user = session?.user ?? null
      setUser(user ? { id: user.id, email: user.email } : null)

      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()
        if (data) {
          setProfile(data)
          setFromProfile(data.level, data.xp, data.hp, data.max_hp)
        }
      } else {
        setProfile(null)
      }

      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'INITIAL_SESSION') {
        setLoading(false)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthListener />
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#2d2d44',
            color: '#e0e0e0',
            border: '2px solid #4a4a6a',
            fontFamily: '"Courier Prime", monospace',
          },
        }}
      />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/habits" element={<HabitsPage />} />
          <Route path="/career" element={<CareerPage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/quests" element={<QuestsPage />} />
          <Route path="/backpack" element={<BackpackPage />} />
          <Route path="/backpack/:id" element={<ItemDetailPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
