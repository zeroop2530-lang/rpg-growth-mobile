import { create } from 'zustand'
import { supabase } from '../config/supabase'
import type { Reminder } from '../lib/types'
import { uuid } from '../lib/utils'
import { useGameStore } from './gameStore'

interface ReminderState {
  reminders: Reminder[]
  loading: boolean
  loadReminders: () => Promise<void>
  addReminder: (reminder: Omit<Reminder, 'id' | 'user_id' | 'created_at' | 'is_completed'>) => Promise<void>
  completeReminder: (id: string) => Promise<void>
  uncompleteReminder: (id: string) => Promise<void>
  deleteReminder: (id: string) => Promise<void>
  generateRandomQuest: () => Promise<void>
}

export const useReminderStore = create<ReminderState>((set, get) => ({
  reminders: [],
  loading: false,

  loadReminders: async () => {
    set({ loading: true })
    const { data } = await supabase.from('reminders').select('*').order('created_at', { ascending: false })
    if (data) set({ reminders: data as Reminder[] })
    set({ loading: false })
  },

  addReminder: async (reminder) => {
    const user = (await supabase.auth.getUser()).data.user
    if (!user) return
    const newReminder: Reminder = {
      id: uuid(),
      user_id: user.id,
      ...reminder,
      is_completed: false,
      created_at: new Date().toISOString(),
    }
    set((s) => ({ reminders: [newReminder, ...s.reminders] }))
    await supabase.from('reminders').insert(newReminder)
  },

  completeReminder: async (id) => {
    set((s) => ({
      reminders: s.reminders.map((r) => (r.id === id ? { ...r, is_completed: true } : r)),
    }))
    await supabase.from('reminders').update({ is_completed: true }).eq('id', id)
    const reminder = get().reminders.find((r) => r.id === id)
    if (reminder) useGameStore.getState().awardXP(reminder.xp_reward)
  },

  uncompleteReminder: async (id) => {
    set((s) => ({
      reminders: s.reminders.map((r) => (r.id === id ? { ...r, is_completed: false } : r)),
    }))
    await supabase.from('reminders').update({ is_completed: false }).eq('id', id)
  },

  deleteReminder: async (id) => {
    set((s) => ({ reminders: s.reminders.filter((r) => r.id !== id) }))
    await supabase.from('reminders').delete().eq('id', id)
  },

  generateRandomQuest: async () => {
    const user = (await supabase.auth.getUser()).data.user
    if (!user) return
    const { data: templates } = await supabase.from('side_quest_templates').select('*')
    if (!templates || templates.length === 0) return
    const random = templates[Math.floor(Math.random() * templates.length)]
    await get().addReminder({
      title: random.title,
      description: random.description,
      due_date: null,
      priority: 'medium',
      quest_type: 'side_quest',
      xp_reward: random.xp_reward,
    })
  },
}))
