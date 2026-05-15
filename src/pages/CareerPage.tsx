import { useEffect, useState } from 'react'
import { useCareerStore } from '../stores/careerStore'
import PixelCard from '../components/ui/PixelCard'
import PixelButton from '../components/ui/PixelButton'
import PixelInput from '../components/ui/PixelInput'
import PixelModal from '../components/ui/PixelModal'
import { EVENT_TYPES } from '../lib/constants'
import { formatDateCN } from '../lib/utils'
import type { CareerEvent } from '../lib/types'

export default function CareerPage() {
  const { events, loadEvents, addEvent, deleteEvent } = useCareerStore()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<Omit<CareerEvent, 'id' | 'user_id' | 'created_at'>>({ title: '', description: '', event_date: '', event_type: 'milestone', icon: '📅' })

  useEffect(() => { loadEvents() }, [])

  const handleAdd = async () => {
    if (!form.title.trim() || !form.event_date) return
    await addEvent(form)
    setShowForm(false)
    setForm({ title: '', description: '', event_date: '', event_type: 'milestone', icon: '📅' })
  }

  return (
    <div className="space-y-6 pb-16 md:pb-0">
      <div className="flex items-center justify-between">
        <h2 className="font-pixel text-lg text-rpg-gold">职业生涯</h2>
        <PixelButton variant="gold" className="text-[9px]" onClick={() => setShowForm(true)}>
          + 记录
        </PixelButton>
      </div>

      {/* Stats */}
      {events.length > 0 && (
        <PixelCard>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="font-pixel text-xs text-rpg-gold">{events.length}</div>
              <div className="font-mono text-[10px] text-rpg-text/50">记录</div>
            </div>
            <div>
              <div className="font-pixel text-xs text-rpg-gold">
                {events.filter((e) => e.event_type === 'milestone').length}
              </div>
              <div className="font-mono text-[10px] text-rpg-text/50">里程碑</div>
            </div>
            <div>
              <div className="font-pixel text-xs text-rpg-gold">
                {events.filter((e) => e.event_type === 'achievement').length}
              </div>
              <div className="font-mono text-[10px] text-rpg-text/50">成就</div>
            </div>
          </div>
        </PixelCard>
      )}

      {/* Timeline */}
      <div className="relative pl-8 border-l-2 border-rpg-text/20">
        {events.length === 0 ? (
          <p className="font-mono text-rpg-text/50 py-8">还没有记录~ 点"+ 记录"添加你的第一个生涯事件</p>
        ) : (
          events.map((event) => (
            <div key={event.id} className="mb-4 relative">
              <div className="absolute -left-[33px] top-2 w-3 h-3 bg-rpg-gold pixel-border-sm" />
              <PixelCard className="relative">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span>{event.icon}</span>
                      <h3 className="font-pixel text-xs text-rpg-text">{event.title}</h3>
                    </div>
                    {event.description && (
                      <p className="font-mono text-sm text-rpg-text/70 mb-2">{event.description}</p>
                    )}
                    <div className="flex gap-3 text-[10px] font-mono text-rpg-text/50">
                      <span>{formatDateCN(event.event_date)}</span>
                      <span className="text-rpg-gold">
                        {EVENT_TYPES.find((t) => t.value === event.event_type)?.label}
                      </span>
                    </div>
                  </div>
                  <button
                    className="font-mono text-xs text-rpg-text/30 hover:text-rpg-hp ml-2"
                    onClick={() => deleteEvent(event.id)}
                  >
                    ✕
                  </button>
                </div>
              </PixelCard>
            </div>
          ))
        )}
      </div>

      <PixelModal open={showForm} onClose={() => setShowForm(false)} title="添加生涯事件">
        <div className="space-y-4">
          <PixelInput label="标题" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <PixelInput label="描述" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <PixelInput label="日期" type="date" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} />
          <div>
            <label className="font-pixel text-[10px] text-rpg-text/70">类型</label>
            <div className="flex gap-2 mt-1">
              {EVENT_TYPES.map((t) => (
                <button
                  key={t.value}
                  className={`pixel-btn text-[9px] px-2 py-1 ${form.event_type === t.value ? 'bg-rpg-gold text-rpg-bg' : ''}`}
                  onClick={() => setForm({ ...form, event_type: t.value, icon: t.icon })}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </div>
          </div>
          <PixelButton variant="gold" onClick={handleAdd}>保存</PixelButton>
        </div>
      </PixelModal>
    </div>
  )
}
