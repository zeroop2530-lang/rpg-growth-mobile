import { create } from 'zustand'
import { supabase } from '../config/supabase'
import type { Profile } from '../lib/types'

interface AuthState {
  user: { id: string; email?: string } | null
  profile: Profile | null
  loading: boolean
  setUser: (user: { id: string; email?: string } | null) => void
  setProfile: (profile: Profile | null) => void
  signOut: () => Promise<void>
  fetchProfile: (userId: string) => Promise<void>
  setLoading: (loading: boolean) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  loading: true,

  setUser: (user) => set({ user }),

  setProfile: (profile) => set({ profile }),

  signOut: async () => {
    await supabase.auth.signOut()
    set({ user: null, profile: null })
  },

  fetchProfile: async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    if (data) set({ profile: data as Profile })
  },

  setLoading: (loading) => set({ loading }),
}))
