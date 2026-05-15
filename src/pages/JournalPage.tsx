import { useEffect, useState } from 'react'
import { useJournalStore } from '../stores/journalStore'
import PixelCard from '../components/ui/PixelCard'
import PixelButton from '../components/ui/PixelButton'
import PixelInput from '../components/ui/PixelInput'
import { MOOD_MAP } from '../lib/constants'
import { todayStr, formatDateCN } from '../lib/utils'
import type { Mood } from '../lib/types'

export default function JournalPage() {
  const { entries, currentEntry, loadEntries, loadEntry, saveEntry } = useJournalStore()
  const [selectedDate, setSelectedDate] = useState(todayStr())
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [mood, setMood] = useState<Mood | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadEntries() }, [])

  useEffect(() => {
    loadEntry(selectedDate)
  }, [selectedDate])

  useEffect(() => {
    if (currentEntry) {
      setTitle(currentEntry.title)
      setContent(currentEntry.content)
      setMood(currentEntry.mood as Mood | null)
    } else {
      setTitle('')
      setContent('')
      setMood(null)
    }
  }, [currentEntry])

  const handleSave = async () => {
    setSaving(true)
    await saveEntry(selectedDate, title, content, mood)
    setSaving(false)
  }

  // Generate date list for scrubber (last 60 days)
  const dates = Array.from({ length: 60 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - i)
    return d.toISOString().slice(0, 10)
  })

  const entryDates = new Set(entries.map((e) => e.entry_date))

  return (
    <div className="space-y-6 pb-16 md:pb-0">
      <h2 className="font-pixel text-lg text-rpg-gold">日记</h2>

      {/* Date Scrubber */}
      <div className="flex gap-1 overflow-x-auto pb-2">
        {dates.map((date) => {
          const hasEntry = entryDates.has(date)
          const isSelected = date === selectedDate
          const d = new Date(date)
          const label = `${d.getMonth() + 1}/${d.getDate()}`
          return (
            <button
              key={date}
              onClick={() => setSelectedDate(date)}
              className={`flex-shrink-0 font-pixel text-[8px] px-2 py-1 pixel-border-sm transition-all ${
                isSelected
                  ? 'bg-rpg-gold text-rpg-bg'
                  : hasEntry
                    ? 'bg-rpg-uncommon/30 text-rpg-uncommon'
                    : 'bg-rpg-bg text-rpg-text/40 hover:text-rpg-text'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>

      {/* Editor */}
      <PixelCard>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-pixel text-xs text-rpg-text">{formatDateCN(selectedDate)}</h3>
          <div className="flex gap-1">
            {MOOD_MAP.map((m) => (
              <button
                key={m.value}
                onClick={() => setMood(mood === m.value ? null : m.value)}
                className={`text-lg transition-all ${mood === m.value ? 'scale-125 drop-shadow-lg' : 'opacity-40 hover:opacity-80'}`}
                title={m.label}
              >
                {m.emoji}
              </button>
            ))}
          </div>
        </div>

        <PixelInput
          placeholder="标题"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mb-3 w-full"
        />
        <textarea
          className="pixel-input w-full h-40 resize-none mb-3"
          placeholder="今天发生了什么..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <PixelButton variant="gold" onClick={handleSave} disabled={saving}>
          {saving ? '保存中...' : '保存日记'}
        </PixelButton>
      </PixelCard>

      {/* Past entries list */}
      <div className="space-y-3">
        <h3 className="font-pixel text-xs text-rpg-text/70">历史日记</h3>
        {entries.slice(0, 10).map((entry) => (
          <button
            key={entry.id}
            className="w-full text-left pixel-border-sm p-3 hover:bg-rpg-surface transition-colors"
            onClick={() => setSelectedDate(entry.entry_date)}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="font-pixel text-[10px] text-rpg-gold">{formatDateCN(entry.entry_date)}</span>
              {entry.mood && (
                <span>{MOOD_MAP.find((m) => m.value === entry.mood)?.emoji}</span>
              )}
            </div>
            <p className="font-mono text-sm text-rpg-text/70 truncate">
              {entry.title || entry.content.slice(0, 50)}
            </p>
          </button>
        ))}
      </div>
    </div>
  )
}
