import { create } from 'zustand'
import { supabase } from '../config/supabase'
import { xpToNextLevel } from '../lib/constants'

interface GameState {
  level: number
  xp: number
  hp: number
  maxHp: number
  xpToNext: number
  justLeveledUp: boolean
  setFromProfile: (level: number, xp: number, hp: number, maxHp: number) => void
  awardXP: (amount: number) => boolean // returns true if leveled up
  takeDamage: (amount: number) => void
  heal: (amount: number) => void
  clearLevelUp: () => void
}

export const useGameStore = create<GameState>((set, get) => ({
  level: 1,
  xp: 0,
  hp: 100,
  maxHp: 100,
  xpToNext: xpToNextLevel(1),
  justLeveledUp: false,

  setFromProfile: (level, xp, hp, maxHp) => {
    set({ level, xp, hp, maxHp, xpToNext: xpToNextLevel(level) })
  },

  awardXP: (amount: number): boolean => {
    const state = get()
    let { xp, level, xpToNext } = state
    xp += amount
    let leveledUp = false

    while (xp >= xpToNext) {
      xp -= xpToNext
      level++
      xpToNext = xpToNextLevel(level)
      leveledUp = true
    }

    set({ xp, level, xpToNext, justLeveledUp: leveledUp })

    // Sync to Supabase profile
    const user = supabase.auth.getUser()
    user.then(({ data }) => {
      if (data.user) {
        supabase
          .from('profiles')
          .update({ xp, level })
          .eq('id', data.user.id)
          .then(() => {})
      }
    })

    return leveledUp
  },

  takeDamage: (amount: number) => {
    const { hp } = get()
    set({ hp: Math.max(0, hp - amount) })
  },

  heal: (amount: number) => {
    const { hp, maxHp } = get()
    set({ hp: Math.min(maxHp, hp + amount) })
  },

  clearLevelUp: () => set({ justLeveledUp: false }),
}))
