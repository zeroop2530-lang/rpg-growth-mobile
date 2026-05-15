import { useEffect, useState } from 'react'
import { useReminderStore } from '../stores/reminderStore'
import PixelCard from '../components/ui/PixelCard'
import PixelButton from '../components/ui/PixelButton'
import PixelInput from '../components/ui/PixelInput'
import PixelModal from '../components/ui/PixelModal'
import { PRIORITY_LABELS, PRIORITY_COLORS } from '../lib/constants'
import type { Priority, Reminder } from '../lib/types'

export default function QuestsPage() {
  const { reminders, loadReminders, addReminder, completeReminder, uncompleteReminder, deleteReminder, generateRandomQuest } = useReminderStore()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium' as Priority, quest_type: 'reminder' as Reminder['quest_type'], xp_reward: 15 })
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('pending')
  const [generating, setGenerating] = useState(false)

  useEffect(() => { loadReminders() }, [])

  const handleAdd = async () => {
    if (!form.title.trim()) return
    await addReminder({ ...form, due_date: null })
    setShowForm(false)
    setForm({ title: '', description: '', priority: 'medium', quest_type: 'reminder', xp_reward: 15 })
  }

  const handleRandom = async () => {
    setGenerating(true)
    await generateRandomQuest()
    setGenerating(false)
  }

  const filtered = reminders.filter((r) => {
    if (filter === 'completed') return r.is_completed
    if (filter === 'pending') return !r.is_completed
    return true
  })

  return (
    <div className="space-y-6 pb-16 md:pb-0">
      <div className="flex items-center justify-between">
        <h2 className="font-pixel text-lg text-rpg-gold">任务板</h2>
        <div className="flex gap-2">
          <PixelButton
            variant="gold"
            className="text-[9px]"
            onClick={handleRandom}
            disabled={generating}
          >
            {generating ? '🎲...' : '🎲 随机任务'}
          </PixelButton>
          <PixelButton variant="default" className="text-[9px]" onClick={() => setShowForm(true)}>
            + 新增
          </PixelButton>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {(['pending', 'completed', 'all'] as const).map((f) => (
          <button
            key={f}
            className={`pixel-btn text-[9px] px-3 py-1 ${filter === f ? 'bg-rpg-gold text-rpg-bg' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'pending' ? '进行中' : f === 'completed' ? '已完成' : '全部'}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="font-mono text-rpg-text/50 text-center py-8">
          {filter === 'pending' ? '没有待办任务~ 点🎲生成一个随机任务吧！' : '暂无'}
        </p>
      ) : (
        <div className="space-y-2">
          {filtered.map((q) => (
            <PixelCard key={q.id} className={q.is_completed ? 'opacity-60' : ''}>
              <div className="flex items-start gap-3">
                <span className="text-lg mt-0.5">
                  {q.quest_type === 'side_quest' ? '🎲' : q.quest_type === 'daily' ? '🔄' : '📌'}
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className={`font-pixel text-xs ${q.is_completed ? 'line-through text-rpg-text/40' : 'text-rpg-text'}`}>
                      {q.title}
                    </h3>
                    <span
                      className="font-pixel text-[7px] px-1 pixel-border-sm"
                      style={{ color: PRIORITY_COLORS[q.priority] }}
                    >
                      {PRIORITY_LABELS[q.priority]}
                    </span>
                  </div>
                  {q.description && (
                    <p className="font-mono text-sm text-rpg-text/70 mb-2">{q.description}</p>
                  )}
                  <div className="flex items-center gap-3">
                    <span className="font-pixel text-[9px] text-rpg-gold">+{q.xp_reward} XP</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  {!q.is_completed ? (
                    <PixelButton variant="green" className="text-[9px] px-2 py-1" onClick={() => completeReminder(q.id)}>
                      完成
                    </PixelButton>
                  ) : (
                    <PixelButton variant="default" className="text-[9px] px-2 py-1" onClick={() => uncompleteReminder(q.id)}>
                      撤销
                    </PixelButton>
                  )}
                  <button
                    className="font-mono text-xs text-rpg-text/30 hover:text-rpg-hp"
                    onClick={() => deleteReminder(q.id)}
                  >删除</button>
                </div>
              </div>
            </PixelCard>
          ))}
        </div>
      )}

      <PixelModal open={showForm} onClose={() => setShowForm(false)} title="新增任务">
        <div className="space-y-4">
          <PixelInput label="标题" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <PixelInput label="描述" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div>
            <label className="font-pixel text-[10px] text-rpg-text/70">优先级</label>
            <div className="flex gap-2 mt-1">
              {(['low', 'medium', 'high', 'urgent'] as Priority[]).map((p) => (
                <button
                  key={p}
                  className={`pixel-btn text-[9px] px-2 py-1 ${form.priority === p ? 'bg-rpg-gold text-rpg-bg' : ''}`}
                  onClick={() => setForm({ ...form, priority: p })}
                >
                  {PRIORITY_LABELS[p]}
                </button>
              ))}
            </div>
          </div>
          <PixelInput label="XP奖励" type="number" value={form.xp_reward} onChange={(e) => setForm({ ...form, xp_reward: +e.target.value })} />
          <PixelButton variant="gold" onClick={handleAdd}>保存</PixelButton>
        </div>
      </PixelModal>
    </div>
  )
}
