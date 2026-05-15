// ── RPG Character ──
export interface Profile {
  id: string
  username: string
  class_name: string
  level: number
  xp: number
  hp: number
  max_hp: number
  sprite_cfg: SpriteConfig | null
  created_at: string
  updated_at: string
}

export interface SpriteConfig {
  skin: number
  hair: number
  outfit: number
  hat: number
  cape: number
  accessory: number
}

// ── Career ──
export interface CareerEvent {
  id: string
  user_id: string
  title: string
  description: string
  event_date: string
  event_type: 'milestone' | 'achievement' | 'event'
  icon: string
  created_at: string
}

// ── Habits ──
export interface Habit {
  id: string
  user_id: string
  name: string
  description: string
  category: HabitCategory
  color: string
  icon: string
  xp_reward: number
  streak_bonus: number
  is_active: boolean
  healthkit_label: string | null
  created_at: string
}

export type HabitCategory = 'daily' | 'fitness' | 'learning' | 'custom'

export interface HabitLog {
  id: string
  habit_id: string
  user_id: string
  completed_date: string
  completed_at: string
  note: string
}

// ── Journal ──
export interface JournalEntry {
  id: string
  user_id: string
  entry_date: string
  title: string
  content: string
  mood: Mood | null
  created_at: string
  updated_at: string
}

export type Mood = 'great' | 'good' | 'neutral' | 'bad' | 'awful'

// ── Reminders / Quests ──
export interface Reminder {
  id: string
  user_id: string
  title: string
  description: string
  due_date: string | null
  priority: Priority
  is_completed: boolean
  quest_type: 'reminder' | 'side_quest' | 'daily'
  xp_reward: number
  created_at: string
}

export type Priority = 'low' | 'medium' | 'high' | 'urgent'

export interface SideQuestTemplate {
  id: string
  title: string
  description: string
  category: string
  xp_reward: number
  difficulty: 'easy' | 'medium' | 'hard'
}

// ── Inventory ──
export interface InventoryItem {
  id: string
  user_id: string
  name: string
  description: string
  category: ItemCategory
  rarity: Rarity
  is_equipped: boolean
  icon: string
  quantity: number
  acquired_date: string
  created_at: string
}

export type ItemCategory = 'tool' | 'book' | 'equipment' | 'collectible' | 'other'
export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'

// ── Chat ──
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

// ── Auth ──
export interface UserSession {
  user: { id: string; email?: string } | null
  session: object | null
}

// ── Game ──
export interface XPBreakdown {
  habits: number
  quests: number
  streak: number
}
