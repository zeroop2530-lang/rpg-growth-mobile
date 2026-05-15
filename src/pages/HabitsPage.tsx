import { useEffect, useState } from 'react'
import { useHabitStore } from '../stores/habitStore'
import PixelCard from '../components/ui/PixelCard'
import PixelButton from '../components/ui/PixelButton'
import PixelInput from '../components/ui/PixelInput'
import PixelModal from '../components/ui/PixelModal'
import type { Habit, HabitCategory } from '../lib/types'
import { HABIT_CATEGORIES } from '../lib/constants'
import { calcStreak, todayStr } from '../lib/utils'

export default function HabitsPage() {
  const { habits, logs, loadHabits, loadLogs, addHabit, updateHabit, deleteHabit, checkIn, uncheck } = useHabitStore()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Habit | null>(null)
  const [form, setForm] = useState({ name: '', category: 'daily' as HabitCategory, color: '#4ade80', icon: '⭐', xp_reward: 10 })
  const [showHeatmap, setShowHeatmap] = useState(false)

  useEffect(() => { loadHabits(); loadLogs() }, [])

  const today = todayStr()

  const openEdit = (h: Habit) => {
    setEditing(h)
    setForm({ name: h.name, category: h.category, color: h.color, icon: h.icon, xp_reward: h.xp_reward })
    setShowForm(true)
  }

  const handleSave = async () => {
    if (!form.name.trim()) return
    if (editing) {
      await updateHabit(editing.id, form)
    } else {
      await addHabit({ ...form, description: '', streak_bonus: 5, is_active: true, healthkit_label: null })
    }
    setShowForm(false)
    setEditing(null)
    setForm({ name: '', category: 'daily', color: '#4ade80', icon: '⭐', xp_reward: 10 })
  }

  // Group habits by category
  const grouped: Record<string, Habit[]> = {}
  for (const h of habits) {
    if (!grouped[h.category]) grouped[h.category] = []
    grouped[h.category].push(h)
  }

  return (
    <div className="space-y-6 pb-16 md:pb-0">
      <div className="flex items-center justify-between">
        <h2 className="font-pixel text-lg text-rpg-gold">习惯</h2>
        <div className="flex gap-2">
          <PixelButton variant="default" className="text-[9px]" onClick={() => setShowHeatmap(!showHeatmap)}>
            {showHeatmap ? '列表' : '热度图'}
          </PixelButton>
          <PixelButton variant="gold" className="text-[9px]" onClick={() => { setEditing(null); setShowForm(true) }}>
            + 添加
          </PixelButton>
        </div>
      </div>

      {showHeatmap ? (
        <PixelCard>
          <HeatmapView logs={logs} />
        </PixelCard>
      ) : (
        <>
          {Object.entries(grouped).map(([cat, items]) => {
            const catInfo = HABIT_CATEGORIES.find((c) => c.value === cat)
            return (
              <PixelCard key={cat}>
                <h3 className="font-pixel text-xs text-rpg-text mb-3">
                  {catInfo?.icon} {catInfo?.label || cat}
                </h3>
                <div className="space-y-2">
                  {items.map((h) => {
                    const todayLog = logs.find((l) => l.habit_id === h.id && l.completed_date === today)
                    const done = !!todayLog
                    const streak = calcStreak(logs.filter((l) => l.habit_id === h.id).map((l) => l.completed_date))
                    return (
                      <div key={h.id} className="flex items-center gap-3 pixel-border-sm p-2 group">
                        <span className="text-lg">{h.icon}</span>
                        <span className={`font-mono text-sm flex-1 ${done ? 'line-through text-rpg-text/40' : ''}`}>
                          {h.name}
                        </span>
                        {streak > 0 && (
                          <span className="font-pixel text-[8px] text-rpg-hp" title="连续天数">🔥{streak}</span>
                        )}
                        <span className="font-pixel text-[9px] text-rpg-xp">+{h.xp_reward}XP</span>
                        <PixelButton
                          variant={done ? 'green' : 'default'}
                          className="text-[9px] px-2 py-1"
                          onClick={() => done ? uncheck(h.id) : checkIn(h.id)}
                        >
                          {done ? '✓' : '打卡'}
                        </PixelButton>
                        <button
                          className="font-mono text-xs text-rpg-text/30 hover:text-rpg-text ml-1"
                          onClick={() => openEdit(h)}
                        >...</button>
                      </div>
                    )
                  })}
                </div>
              </PixelCard>
            )
          })}
          {habits.length === 0 && (
            <p className="font-mono text-rpg-text/50 text-center py-8">还没有习惯，点"+ 添加"开始吧！</p>
          )}
        </>
      )}

      <PixelModal open={showForm} onClose={() => setShowForm(false)} title={editing ? '编辑习惯' : '添加习惯'}>
        <div className="space-y-4">
          <PixelInput label="名称" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <div>
            <label className="font-pixel text-[10px] text-rpg-text/70">分类</label>
            <div className="flex gap-2 mt-1">
              {HABIT_CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  className={`pixel-btn text-[9px] px-2 py-1 ${form.category === c.value ? 'bg-rpg-gold text-rpg-bg' : ''}`}
                  onClick={() => setForm({ ...form, category: c.value })}
                >
                  {c.icon} {c.label}
                </button>
              ))}
            </div>
          </div>
          <PixelInput label="图标" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          <PixelInput label="XP奖励" type="number" value={form.xp_reward} onChange={(e) => setForm({ ...form, xp_reward: +e.target.value })} />
          <div className="flex gap-2">
            <PixelButton variant="gold" onClick={handleSave}>保存</PixelButton>
            {editing && (
              <PixelButton variant="red" onClick={() => { deleteHabit(editing.id); setShowForm(false); setEditing(null) }}>
                删除
              </PixelButton>
            )}
          </div>
        </div>
      </PixelModal>
    </div>
  )
}

function HeatmapView({ logs }: { logs: { completed_date: string }[] }) {
  const dates = [...new Set(logs.map((l) => l.completed_date))]
  const last90 = Array.from({ length: 90 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - i)
    return d.toISOString().slice(0, 10)
  }).reverse()

  return (
    <div className="flex flex-wrap gap-1">
      {last90.map((date) => {
        const done = dates.includes(date)
        return (
          <div
            key={date}
            className={`w-3 h-3 pixel-border-sm ${done ? 'bg-rpg-uncommon' : 'bg-rpg-bg'}`}
            title={`${date}: ${done ? '已完成' : '未完成'}`}
          />
        )
      })}
    </div>
  )
}
