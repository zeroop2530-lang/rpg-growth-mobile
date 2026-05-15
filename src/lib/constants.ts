import type { Rarity, HabitCategory, ItemCategory, Mood, Priority, SideQuestTemplate } from './types'

// XP needed to reach next level: level * XP_PER_LEVEL + XP_BASE
export const XP_PER_LEVEL = 100
export const XP_BASE = 50
export const HP_MAX_BASE = 100

export function xpToNextLevel(level: number): number {
  return level * XP_PER_LEVEL + XP_BASE
}

// Rarity label map
export const RARITY_LABELS: Record<Rarity, string> = {
  common: '普通',
  uncommon: '不凡',
  rare: '稀有',
  epic: '史诗',
  legendary: '传说',
}

export const RARITY_COLORS: Record<Rarity, string> = {
  common: '#95a5a6',
  uncommon: '#2ecc71',
  rare: '#3498db',
  epic: '#9b59b6',
  legendary: '#e67e22',
}

export const RARITY_XP_BONUS: Record<Rarity, number> = {
  common: 0,
  uncommon: 5,
  rare: 10,
  epic: 20,
  legendary: 40,
}

// Habit categories
export const HABIT_CATEGORIES: { value: HabitCategory; label: string; icon: string }[] = [
  { value: 'daily', label: '日常', icon: '🏠' },
  { value: 'fitness', label: '健身', icon: '💪' },
  { value: 'learning', label: '学习', icon: '📚' },
  { value: 'custom', label: '自定义', icon: '⭐' },
]

// Item categories
export const ITEM_CATEGORIES: { value: ItemCategory; label: string }[] = [
  { value: 'equipment', label: '装备' },
  { value: 'tool', label: '工具' },
  { value: 'book', label: '书籍' },
  { value: 'collectible', label: '收藏品' },
  { value: 'other', label: '其他' },
]

// Mood map
export const MOOD_MAP: { value: Mood; label: string; emoji: string }[] = [
  { value: 'great', label: '超棒', emoji: '😄' },
  { value: 'good', label: '不错', emoji: '🙂' },
  { value: 'neutral', label: '一般', emoji: '😐' },
  { value: 'bad', label: '不好', emoji: '😟' },
  { value: 'awful', label: '糟糕', emoji: '😢' },
]

// Priority
export const PRIORITY_LABELS: Record<Priority, string> = {
  low: '低',
  medium: '中',
  high: '高',
  urgent: '紧急',
}

export const PRIORITY_COLORS: Record<Priority, string> = {
  low: '#95a5a6',
  medium: '#f1c40f',
  high: '#e67e22',
  urgent: '#e74c3c',
}

// Career event types
export const EVENT_TYPES = [
  { value: 'milestone' as const, label: '里程碑', icon: '🚩' },
  { value: 'achievement' as const, label: '成就', icon: '🏆' },
  { value: 'event' as const, label: '事件', icon: '📌' },
]

// Level milestone sprite evolution
export const LEVEL_SPRITE_STAGES = [
  { minLevel: 1, maxLevel: 4, outfit: 0, hat: -1, cape: -1, glow: false },
  { minLevel: 5, maxLevel: 9, outfit: 1, hat: 0, cape: -1, glow: false },
  { minLevel: 10, maxLevel: 14, outfit: 2, hat: 1, cape: 0, glow: false },
  { minLevel: 15, maxLevel: 19, outfit: 2, hat: 2, cape: 1, glow: true },
  { minLevel: 20, maxLevel: 999, outfit: 3, hat: 3, cape: 2, glow: true },
]

// Default side quest templates seed
export const DEFAULT_SIDE_QUESTS: Omit<SideQuestTemplate, 'id'>[] = [
  { title: '画一只你最喜欢的动物', description: '用任何工具画下它，享受5分钟的创作时光。', category: 'art', xp_reward: 20, difficulty: 'easy' },
  { title: '整理一个抽屉', description: '选一个抽屉，把它整理干净。只需要5分钟！', category: 'life', xp_reward: 15, difficulty: 'easy' },
  { title: '喝3杯水', description: '今天多喝点水，对身体好。', category: 'health', xp_reward: 10, difficulty: 'easy' },
  { title: '写一首俳句', description: '写一首关于教学或生活的三行俳句。', category: 'creative', xp_reward: 20, difficulty: 'medium' },
  { title: '散步15分钟', description: '出门走走，呼吸新鲜空气。', category: 'health', xp_reward: 15, difficulty: 'easy' },
  { title: '给家人/朋友发一条问候', description: '联系一个很久没聊的人，问声好。', category: 'social', xp_reward: 10, difficulty: 'easy' },
  { title: '读10页书', description: '拿起书架上的那本书，读10页。', category: 'learning', xp_reward: 20, difficulty: 'medium' },
  { title: '做5分钟拉伸', description: '站起来，伸展一下身体。', category: 'health', xp_reward: 10, difficulty: 'easy' },
  { title: '写3件感恩的事', description: '写下今天让你感恩的3件事。', category: 'mental', xp_reward: 15, difficulty: 'easy' },
  { title: '清理手机桌面', description: '整理手机App图标，删除不再用的。', category: 'life', xp_reward: 10, difficulty: 'easy' },
  { title: '学一个英语单词', description: '查一个不会的单词，记住它。', category: 'learning', xp_reward: 10, difficulty: 'easy' },
  { title: '做一件家务', description: '扫个地、擦个桌子、洗个碗，任选其一。', category: 'life', xp_reward: 15, difficulty: 'easy' },
  { title: '拍一张窗外的照片', description: '用手机拍下此刻窗外的风景。', category: 'creative', xp_reward: 10, difficulty: 'easy' },
  { title: '写明天的待办清单', description: '列出明天最重要的3件事。', category: 'life', xp_reward: 10, difficulty: 'easy' },
  { title: '尝试一个新的配色方案', description: '作为美术老师，试试一组新的颜色搭配吧。', category: 'art', xp_reward: 25, difficulty: 'hard' },
]
