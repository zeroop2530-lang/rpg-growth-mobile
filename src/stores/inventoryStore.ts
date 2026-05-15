import { create } from 'zustand'
import { supabase } from '../config/supabase'
import type { InventoryItem } from '../lib/types'
import { uuid } from '../lib/utils'

interface InventoryState {
  items: InventoryItem[]
  loading: boolean
  loadItems: () => Promise<void>
  addItem: (item: Omit<InventoryItem, 'id' | 'user_id' | 'created_at'>) => Promise<void>
  updateItem: (id: string, partial: Partial<InventoryItem>) => Promise<void>
  deleteItem: (id: string) => Promise<void>
  toggleEquip: (id: string) => Promise<void>
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  items: [],
  loading: false,

  loadItems: async () => {
    set({ loading: true })
    const { data } = await supabase.from('inventory_items').select('*').order('created_at', { ascending: false })
    if (data) set({ items: data as InventoryItem[] })
    set({ loading: false })
  },

  addItem: async (item) => {
    const user = (await supabase.auth.getUser()).data.user
    if (!user) return
    const newItem: InventoryItem = {
      id: uuid(),
      user_id: user.id,
      ...item,
      created_at: new Date().toISOString(),
    }
    set((s) => ({ items: [newItem, ...s.items] }))
    await supabase.from('inventory_items').insert(newItem)
  },

  updateItem: async (id, partial) => {
    set((s) => ({
      items: s.items.map((i) => (i.id === id ? { ...i, ...partial } : i)),
    }))
    await supabase.from('inventory_items').update(partial).eq('id', id)
  },

  deleteItem: async (id) => {
    set((s) => ({ items: s.items.filter((i) => i.id !== id) }))
    await supabase.from('inventory_items').delete().eq('id', id)
  },

  toggleEquip: async (id) => {
    const item = get().items.find((i) => i.id === id)
    if (!item) return
    // Unequip all items of same category first
    if (!item.is_equipped) {
      await supabase
        .from('inventory_items')
        .update({ is_equipped: false })
        .eq('user_id', item.user_id)
        .eq('category', item.category)
    }
    const newState = !item.is_equipped
    set((s) => ({
      items: s.items.map((i) => {
        if (i.id === id) return { ...i, is_equipped: newState }
        if (i.category === item.category && !item.is_equipped) return { ...i, is_equipped: false }
        return i
      }),
    }))
    await supabase.from('inventory_items').update({ is_equipped: newState }).eq('id', id)
  },
}))
