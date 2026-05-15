import { useEffect, useState } from 'react'
import CharacterSprite from '../components/rpg/CharacterSprite'
import XPFloat from '../components/rpg/XPFloat'
import PixelCard from '../components/ui/PixelCard'
import PixelButton from '../components/ui/PixelButton'
import { useGameStore } from '../stores/gameStore'
import { useHabitStore } from '../stores/habitStore'
import { useReminderStore } from '../stores/reminderStore'
import { useAuthStore } from '../stores/authStore'
import { calcStreak, todayStr } from '../lib/utils'

export default function Dashboard() {
  const { level, hp, maxHp } = useGameStore()
  const { habits, logs, loadHabits, loadLogs, checkIn, uncheck } = useHabitStore()
  const { reminders, loadReminders, completeReminder } = useReminderStore()
  const { profile } = useAuthStore()
  const [xpTrigger, setXpTrigger] = useState(0)
  const [lastXP, setLastXP] = useState(0)

  useEffect(() => {
    loadHabits()
    loadLogs()
    loadReminders()
  }, [])

  const today = todayStr()
  const activeQuests = reminders.filter((r) => !r.is_completed).slice(0, 3)
  const totalStreak = calcStreak([...new Set(logs.map((l) => l.completed_date))])

  const handleCheckIn = async (habitId: string) => {
    const prevXP = useGameStore.getState().xp
    await checkIn(habitId)
    const newXP = useGameStore.getState().xp
    setLastXP(newXP - prevXP)
    setXpTrigger((t) => t + 1)
  }

  const handleUncheck = async (habitId: string) => {
    await uncheck(habitId)
  }

  return (
    <div className="space-y-6 pb-16 md:pb-0">
      <XPFloat amount={lastXP} trigger={xpTrigger} />

      {/* Hero Section */}
      <div className="pixel-card flex flex-col sm:flex-row items-center gap-6">
        <CharacterSprite level={level} width={128} height={128} />
        <div className="flex-1 text-center sm:text-left">
          <h2 className="font-pixel text-lg text-rpg-gold mb-1">
            {profile?.username || '冒险者'}
          </h2>
          <p className="font-mono text-sm text-rpg-text/70 mb-2">
            {profile?.class_name || 'Teacher'} · Lv.{level} · ♥ {hp}/{maxHp}
          </p>
          <p className="font-mono text-xs text-rpg-text/50">
            🔥 累计连续 {totalStreak} 天
          </p>
        </div>
      </div>

      {/* Today's Habits */}
      <PixelCard>
        <h3 className="font-pixel text-xs text-rpg-gold mb-4">今日习惯</h3>
        {habits.length === 0 ? (
          <p className="font-mono text-sm text-rpg-text/50">还没有习惯，去"习惯"页面添加吧~</p>
        ) : (
          <div className="space-y-2">
            {habits.filter((h) => h.is_active).map((h) => {
              const todayLog = logs.find((l) => l.habit_id === h.id && l.completed_date === today)
              const done = !!todayLog
              return (
                <div key={h.id} className="flex items-center gap-3 pixel-border-sm p-2">
                  <span className="text-lg">{h.icon}</span>
                  <span className={`font-mono text-sm flex-1 ${done ? 'line-through text-rpg-text/40' : ''}`}>
                    {h.name}
                  </span>
                  <span className="font-pixel text-[9px] text-rpg-xp">+{h.xp_reward}XP</span>
                  <PixelButton
                    variant={done ? 'green' : 'default'}
                    className="text-[9px] px-2 py-1"
                    onClick={() => done ? handleUncheck(h.id) : handleCheckIn(h.id)}
                  >
                    {done ? '✓' : '打卡'}
                  </PixelButton>
                </div>
              )
            })}
          </div>
        )}
      </PixelCard>

      {/* Active Quests */}
      <PixelCard>
        <h3 className="font-pixel text-xs text-rpg-gold mb-4">当前任务</h3>
        {activeQuests.length === 0 ? (
          <p className="font-mono text-sm text-rpg-text/50">没有待办任务~</p>
        ) : (
          <div className="space-y-2">
            {activeQuests.map((q) => (
              <div key={q.id} className="flex items-center gap-3 pixel-border-sm p-2">
                <span className="text-sm">
                  {q.quest_type === 'side_quest' ? '🎲' : '📌'}
                </span>
                <span className="font-mono text-sm flex-1">{q.title}</span>
                <span className="font-pixel text-[9px] text-rpg-gold">+{q.xp_reward}XP</span>
                <PixelButton
                  variant="green"
                  className="text-[9px] px-2 py-1"
                  onClick={() => completeReminder(q.id)}
                >
                  完成
                </PixelButton>
              </div>
            ))}
          </div>
        )}
      </PixelCard>
    </div>
  )
}
