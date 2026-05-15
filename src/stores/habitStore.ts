import { create } from 'zustand'
import { supabase } from '../config/supabase'
import type { Habit, HabitLog } from '../lib/types'
import { todayStr, uuid } from '../lib/utils'
import { useGameStore } from './gameStore'

interface HabitState {
  habits: Habit[]
  logs: HabitLog[]
  loading: boolean
  loadHabits: () => Promise<void>
  loadLogs: (habitId?: string) => Promise<void>
  addHabit: (habit: Omit<Habit, 'id' | 'user_id' | 'created_at'>) => Promise<void>
  updateHabit: (id: string, partial: Partial<Habit>) => Promise<void>
  deleteHabit: (id: string) => Promise<void>
  checkIn: (habitId: string) => Promise<void>
  uncheck: (habitId: string) => Promise<void>
  getTodayLog: (habitId: string) => HabitLog | undefined
}

export const useHabitStore = create<HabitState>((set, get) => ({
  habits: [],
  logs: [],
  loading: false,

  loadHabits: async () => {
    set({ loading: true })
    const { data } = await supabase.from('habits').select('*').order('created_at')
    if (data) set({ habits: data as Habit[] })
    set({ loading: false })
  },

  loadLogs: async (habitId) => {
    set({ loading: true })
    let query = supabase.from('habit_logs').select('*')
    if (habitId) query = query.eq('habit_id', habitId)
    const { data } = await query.order('completed_date', { ascending: false })
    if (data) set({ logs: data as HabitLog[] })
    set({ loading: false })
  },

  addHabit: async (habit) => {
    const user = (await supabase.auth.getUser()).data.user
    if (!user) return
    const newHabit: Habit = {
      id: uuid(),
      user_id: user.id,
      ...habit,
      created_at: new Date().toISOString(),
    }
    set((s) => ({ habits: [...s.habits, newHabit] }))
    await supabase.from('habits').insert(newHabit)
  },

  updateHabit: async (id, partial) => {
    set((s) => ({
      habits: s.habits.map((h) => (h.id === id ? { ...h, ...partial } : h)),
    }))
    await supabase.from('habits').update(partial).eq('id', id)
  },

  deleteHabit: async (id) => {
    set((s) => ({ habits: s.habits.filter((h) => h.id !== id) }))
    await supabase.from('habits').delete().eq('id', id)
  },

  checkIn: async (habitId) => {
    const user = (await supabase.auth.getUser()).data.user
    if (!user) return
    const habit = get().habits.find((h) => h.id === habitId)
    if (!habit) return

    const log: HabitLog = {
      id: uuid(),
      habit_id: habitId,
      user_id: user.id,
      completed_date: todayStr(),
      completed_at: new Date().toISOString(),
      note: '',
    }

    set((s) => ({ logs: [log, ...s.logs] }))
    await supabase.from('habit_logs').insert(log)

    // Award XP
    const streak = get().logs.filter((l) => l.habit_id === habitId).length
    const streakBonus = streak > 1 ? habit.streak_bonus * Math.min(streak, 7) : 0
    useGameStore.getState().awardXP(habit.xp_reward + streakBonus)
  },

  uncheck: async (habitId) => {
    const today = todayStr()
    const log = get().logs.find((l) => l.habit_id === habitId && l.completed_date === today)
    if (!log) return
    set((s) => ({ logs: s.logs.filter((l) => l.id !== log.id) }))
    await supabase.from('habit_logs').delete().eq('id', log.id)
  },

  getTodayLog: (habitId) => {
    return get().logs.find((l) => l.habit_id === habitId && l.completed_date === todayStr())
  },
}))
