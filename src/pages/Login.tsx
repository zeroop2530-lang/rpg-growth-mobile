import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { supabase } from '../config/supabase'
import { useAuthStore } from '../stores/authStore'
import PixelButton from '../components/ui/PixelButton'
import PixelInput from '../components/ui/PixelInput'

export default function LoginPage() {
  const { user } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/" replace />

  const handleLogin = async () => {
    setError('')
    setLoading(true)
    const { error: err } = await supabase.auth.signInWithPassword({ email, password })
    if (err) setError(err.message)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-rpg-bg flex items-center justify-center">
      <div className="pixel-border bg-rpg-surface p-8 w-full max-w-sm mx-4">
        <h1 className="font-pixel text-rpg-gold text-center text-lg mb-6">PIXELQUEST</h1>
        <p className="font-mono text-rpg-text/70 text-center text-sm mb-6">像素 RPG 成长日志</p>

        {error && (
          <div className="pixel-border-sm bg-rpg-hp/20 text-rpg-hp font-mono text-xs p-2 mb-4 text-center">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-4">
          <PixelInput
            label="邮箱"
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          />
          <PixelInput
            label="密码"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          />
          <PixelButton variant="gold" onClick={handleLogin} disabled={loading}>
            {loading ? '登录中...' : '登 录'}
          </PixelButton>
        </div>

        <p className="font-mono text-xs text-rpg-text/50 text-center mt-6">
          还没有账号？{' '}
          <Link to="/register" className="text-rpg-gold hover:underline">注册</Link>
        </p>
      </div>
    </div>
  )
}
