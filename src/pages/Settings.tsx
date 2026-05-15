import PixelCard from '../components/ui/PixelCard'
import PixelButton from '../components/ui/PixelButton'
import { useAuthStore } from '../stores/authStore'

export default function SettingsPage() {
  const { user, profile, signOut } = useAuthStore()

  return (
    <div className="space-y-6 max-w-md mx-auto pb-16 md:pb-0">
      <h2 className="font-pixel text-lg text-rpg-gold">设置</h2>

      <PixelCard>
        <h3 className="font-pixel text-xs text-rpg-text mb-4">账号信息</h3>
        <div className="space-y-3 font-mono text-sm text-rpg-text/70">
          <p>邮箱：{user?.email}</p>
          <p>角色名：{profile?.username || '-'}</p>
          <p>职业：{profile?.class_name || 'Teacher'}</p>
          <p>等级：Lv.{profile?.level || 1}</p>
          <p>经验：{profile?.xp || 0} XP</p>
        </div>
      </PixelCard>

      <PixelCard>
        <h3 className="font-pixel text-xs text-rpg-text mb-4">操作</h3>
        <PixelButton variant="red" onClick={signOut}>
          退出登录
        </PixelButton>
      </PixelCard>
    </div>
  )
}
