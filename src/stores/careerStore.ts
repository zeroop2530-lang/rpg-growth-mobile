import { create } from 'zustand'
import { supabase } from '../config/supabase'
import type { CareerEvent } from '../lib/types'
import { uuid } from '../lib/utils'

interface CareerState {
  events: CareerEvent[]
  loading: boolean
  loadEvents: () => Promise<void>
  addEvent: (event: Omit<CareerEvent, 'id' | 'user_id' | 'created_at'>) => Promise<void>
  updateEvent: (id: string, partial: Partial<CareerEvent>) => Promise<void>
  deleteEvent: (id: string) => Promise<void>
}

export const useCareerStore = create<CareerState>((set) => ({
  events: [],
  loading: false,

  loadEvents: async () => {
    set({ loading: true })
    const { data } = await supabase
      .from('career_events')
      .select('*')
      .order('event_date', { ascending: false })
    if (data) set({ events: data as CareerEvent[] })
    set({ loading: false })
  },

  addEvent: async (event) => {
    const user = (await supabase.auth.getUser()).data.user
    if (!user) return
    const newEvent: CareerEvent = {
      id: uuid(),
      user_id: user.id,
      ...event,
      created_at: new Date().toISOString(),
    }
    set((s) => ({ events: [newEvent, ...s.events].sort((a, b) => b.event_date.localeCompare(a.event_date)) }))
    await supabase.from('career_events').insert(newEvent)
  },

  updateEvent: async (id, partial) => {
    set((s) => ({
      events: s.events.map((e) => (e.id === id ? { ...e, ...partial } : e)),
    }))
    await supabase.from('career_events').update(partial).eq('id', id)
  },

  deleteEvent: async (id) => {
    set((s) => ({ events: s.events.filter((e) => e.id !== id) }))
    await supabase.from('career_events').delete().eq('id', id)
  },
}))
