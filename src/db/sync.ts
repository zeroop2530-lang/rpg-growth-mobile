import { supabase } from '../config/supabase'
import { db, getPendingSyncCount } from './dexie'

/**
 * Process the sync queue: replay all offline mutations against Supabase.
 * Called when coming back online.
 */
export async function processSyncQueue(): Promise<{ success: number; failed: number }> {
  const items = await db.syncQueue.orderBy('id').toArray()
  if (items.length === 0) return { success: 0, failed: 0 }

  let success = 0
  let failed = 0

  for (const item of items) {
    try {
      switch (item.operation) {
        case 'insert':
          await supabase.from(item.table).insert(item.payload as Record<string, unknown>)
          break
        case 'update':
          await supabase.from(item.table).update(item.payload as Record<string, unknown>).eq('id', item.recordId)
          break
        case 'delete':
          await supabase.from(item.table).delete().eq('id', item.recordId)
          break
      }
      await db.syncQueue.delete(item.id!)
      success++
    } catch {
      failed++
    }
  }

  return { success, failed }
}

/**
 * Mirror Supabase data into local Dexie for offline access.
 */
export async function mirrorFromSupabase(userId: string): Promise<void> {
  const tables = ['habits', 'habit_logs', 'journal_entries', 'inventory_items', 'reminders', 'career_events']

  for (const table of tables) {
    const { data } = await supabase.from(table).select('*').eq('user_id', userId)
    if (data && data.length > 0) {
      await (db as Record<string, any>)[table]?.bulkPut?.(data)
    }
  }
}

/**
 * Listen to online/offline events and process sync on reconnect.
 */
export function setupSyncListener(): () => void {
  const handleOnline = async () => {
    const pending = await getPendingSyncCount()
    if (pending > 0) {
      await processSyncQueue()
    }
  }

  window.addEventListener('online', handleOnline)
  return () => window.removeEventListener('online', handleOnline)
}
