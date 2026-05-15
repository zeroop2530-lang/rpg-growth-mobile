import Dexie, { type Table } from 'dexie'
import type {
  Habit,
  HabitLog,
  JournalEntry,
  InventoryItem,
  Reminder,
  CareerEvent,
  Profile,
  ChatMessage,
} from '../lib/types'

interface SyncQueueItem {
  id?: number
  table: string
  operation: 'insert' | 'update' | 'delete'
  recordId: string
  payload: unknown
  created_at: string
}

class PixelQuestDB extends Dexie {
  profiles!: Table<Profile, string>
  habits!: Table<Habit, string>
  habitLogs!: Table<HabitLog, string>
  journalEntries!: Table<JournalEntry, string>
  inventoryItems!: Table<InventoryItem, string>
  reminders!: Table<Reminder, string>
  careerEvents!: Table<CareerEvent, string>
  chatMessages!: Table<ChatMessage, string>
  syncQueue!: Table<SyncQueueItem, number>

  constructor() {
    super('PixelQuestDB')
    this.version(1).stores({
      profiles: 'id',
      habits: 'id, user_id, category',
      habitLogs: 'id, habit_id, user_id, completed_date, [habit_id+completed_date]',
      journalEntries: 'id, user_id, entry_date',
      inventoryItems: 'id, user_id, category, rarity',
      reminders: 'id, user_id, is_completed, quest_type',
      careerEvents: 'id, user_id, event_date',
      chatMessages: 'id, created_at',
      syncQueue: '++id, table, created_at',
    })
  }
}

export const db = new PixelQuestDB()

// ── Sync helpers ──

export async function queueForSync(
  table: string,
  operation: 'insert' | 'update' | 'delete',
  recordId: string,
  payload: unknown,
) {
  await db.syncQueue.add({
    table,
    operation,
    recordId,
    payload,
    created_at: new Date().toISOString(),
  })
}

export async function getPendingSyncCount(): Promise<number> {
  return db.syncQueue.count()
}

export async function clearSyncQueue(): Promise<void> {
  await db.syncQueue.clear()
}
