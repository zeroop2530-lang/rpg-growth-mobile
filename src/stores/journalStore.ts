import { create } from 'zustand'
import { supabase } from '../config/supabase'
import type { JournalEntry, Mood } from '../lib/types'
import { uuid } from '../lib/utils'

interface JournalState {
  entries: JournalEntry[]
  currentEntry: JournalEntry | null
  loading: boolean
  loadEntries: () => Promise<void>
  loadEntry: (date: string) => Promise<void>
  saveEntry: (date: string, title: string, content: string, mood: Mood | null) => Promise<void>
}

export const useJournalStore = create<JournalState>((set, get) => ({
  entries: [],
  currentEntry: null,
  loading: false,

  loadEntries: async () => {
    set({ loading: true })
    const { data } = await supabase
      .from('journal_entries')
      .select('*')
      .order('entry_date', { ascending: false })
    if (data) set({ entries: data as JournalEntry[] })
    set({ loading: false })
  },

  loadEntry: async (date) => {
    set({ loading: true })
    const { data } = await supabase
      .from('journal_entries')
      .select('*')
      .eq('entry_date', date)
      .single()
    if (data) {
      set({ currentEntry: data as JournalEntry, loading: false })
    } else {
      set({ currentEntry: null, loading: false })
    }
  },

  saveEntry: async (date, title, content, mood) => {
    const user = (await supabase.auth.getUser()).data.user
    if (!user) return
    const existing = get().entries.find((e) => e.entry_date === date)

    if (existing) {
      const updated = { ...existing, title, content, mood, updated_at: new Date().toISOString() }
      set((s) => ({
        entries: s.entries.map((e) => (e.id === existing.id ? updated : e)),
        currentEntry: updated,
      }))
      await supabase.from('journal_entries').update({ title, content, mood }).eq('id', existing.id)
    } else {
      const entry: JournalEntry = {
        id: uuid(),
        user_id: user.id,
        entry_date: date,
        title,
        content,
        mood,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      set((s) => ({
        entries: [entry, ...s.entries],
        currentEntry: entry,
      }))
      await supabase.from('journal_entries').insert(entry)
    }
  },
}))
