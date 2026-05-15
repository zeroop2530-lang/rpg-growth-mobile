import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { supabase } from '../config/supabase'
import { useAuthStore } from '../stores/authStore'
import PixelButton from '../components/ui/PixelButton'
import PixelInput from '../components/ui/PixelInput'

export default function RegisterPage() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/" replace />

  const handleRegister = async () => {
    setError('')
    setLoading(true)
    const { error: err } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username },
      },
    })
    if (err) {
      setError(err.message)
      setLoading(false)
    } else {
      navigate('/')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-rpg-bg flex items-center justify-center">
      <div className="pixel-border bg-rpg-surface p-8 w-full max-w-sm mx-4">
        <h1 className="font-pixel text-rpg-gold text-center text-lg mb-6">创建角色</h1>
        <p className="font-mono text-rpg-text/70 text-center text-sm mb-6">加入像素 RPG 成长之旅</p>

        {error && (
          <div className="pixel-border-sm bg-rpg-hp/20 text-rpg-hp font-mono text-xs p-2 mb-4 text-center">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-4">
          <PixelInput
            label="角色名"
            placeholder="你的名字"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <PixelInput
            label="邮箱"
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <PixelInput
            label="密码"
            type="password"
            placeholder="至少6位"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleRegister()}
          />
          <PixelButton variant="gold" onClick={handleRegister} disabled={loading}>
            {loading ? '创建中...' : '创 建'}
          </PixelButton>
        </div>

        <p className="font-mono text-xs text-rpg-text/50 text-center mt-6">
          已有账号？{' '}
          <Link to="/login" className="text-rpg-gold hover:underline">登录</Link>
        </p>
      </div>
    </div>
  )
}
