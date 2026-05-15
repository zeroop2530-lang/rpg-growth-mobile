import { format, parseISO } from 'date-fns'

export function todayStr(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function nowISO(): string {
  return new Date().toISOString()
}

export function formatDate(date: string): string {
  return format(parseISO(date), 'yyyy-MM-dd')
}

export function formatDateCN(date: string): string {
  return format(parseISO(date), 'yyyy年M月d日')
}

export function formatDateTime(date: string): string {
  return format(parseISO(date), 'yyyy-MM-dd HH:mm')
}

/**
 * Calculate the current streak (consecutive days ending at today or yesterday).
 * dates should be an array of unique date strings in 'yyyy-MM-dd' format.
 */
export function calcStreak(dates: string[]): number {
  if (dates.length === 0) return 0

  const sorted = [...dates].sort().reverse()
  const today = todayStr()
  let streak = 0
  let expected = today

  // Allow streak to count if last completion was today or yesterday
  if (sorted[0] !== today && sorted[0] !== yesterdayStr()) {
    return 0
  }

  if (sorted[0] === yesterdayStr()) {
    expected = yesterdayStr()
  }

  for (const d of sorted) {
    if (d === expected) {
      streak++
      expected = dayBefore(expected)
    } else if (d < expected) {
      break
    }
    // if d > expected, skip (can happen if sorted[0] is today but we have duplicate entries)
  }

  return streak
}

function yesterdayStr(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return format(d, 'yyyy-MM-dd')
}

function dayBefore(dateStr: string): string {
  const d = new Date(dateStr)
  d.setDate(d.getDate() - 1)
  return format(d, 'yyyy-MM-dd')
}

/**
 * Generate a simple UUID v4
 */
export function uuid(): string {
  return crypto.randomUUID()
}
