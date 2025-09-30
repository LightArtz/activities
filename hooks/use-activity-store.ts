"use client"

import useSWR from "swr"

export type ActivityLog = {
  id: string
  date: string // YYYY-MM-DD
  start: string // HH:mm
  end: string // HH:mm
  category: string
  note?: string
  durationMins: number
}

const STORE_KEY = "activity-logs-v1"
const CAT_KEY = "activity-categories-v1"

export const defaultCategories = [
  "Study",
  "Work",
  "Exercise",
  "Leisure",
  "Chores",
  "Sleep",
  "Commute",
  "Social",
  "Creative",
] as const

type Store = {
  logs: ActivityLog[]
  categories: string[]
  addLog: (input: Omit<ActivityLog, "id">) => void
  removeLog: (id: string) => void
  addCategory: (name: string) => void
}

function readJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJSON<T>(key: string, value: T) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(key, JSON.stringify(value))
}

export function useActivityStore(): Store {
  const { data: logs = [], mutate: mutateLogs } = useSWR<ActivityLog[]>(
    STORE_KEY,
    () => readJSON<ActivityLog[]>(STORE_KEY, []),
    { revalidateOnFocus: false, revalidateIfStale: false, revalidateOnReconnect: false },
  )

  const { data: categories = [], mutate: mutateCats } = useSWR<string[]>(
    CAT_KEY,
    () => {
      const c = readJSON<string[]>(CAT_KEY, [])
      if (c.length === 0) return Array.from(defaultCategories)
      return c
    },
    { revalidateOnFocus: false, revalidateIfStale: false, revalidateOnReconnect: false },
  )

  function addLog(input: Omit<ActivityLog, "id">) {
    const id = crypto.randomUUID()
    const next = [{ id, ...input }, ...logs]
    writeJSON(STORE_KEY, next)
    mutateLogs(next, false)
  }

  function removeLog(id: string) {
    const next = logs.filter((l) => l.id !== id)
    writeJSON(STORE_KEY, next)
    mutateLogs(next, false)
  }

  function addCategory(name: string) {
    const n = name.trim()
    if (!n) return
    if (categories.includes(n)) return
    const next = [...categories, n]
    writeJSON(CAT_KEY, next)
    mutateCats(next, false)
  }

  return { logs, categories, addLog, removeLog, addCategory }
}

// Time helpers
export function minutesBetween(startHHmm: string, endHHmm: string) {
  // assumes same day and 24h clock; if end < start, returns 0
  const [sh, sm] = startHHmm.split(":").map(Number)
  const [eh, em] = endHHmm.split(":").map(Number)
  const start = sh * 60 + sm
  const end = eh * 60 + em
  return Math.max(0, end - start)
}

export function getTodayISO() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${d.getFullYear()}-${m}-${day}`
}

export function startOfWeekISO(isoDate: string) {
  const d = new Date(isoDate + "T00:00:00")
  const day = (d.getDay() + 6) % 7 // make Monday = 0
  d.setDate(d.getDate() - day)
  return toISO(d)
}

export function addDaysISO(isoDate: string, days: number) {
  const d = new Date(isoDate + "T00:00:00")
  d.setDate(d.getDate() + days)
  return toISO(d)
}

export function addDays(d: Date, days: number) {
  const n = new Date(d)
  n.setDate(n.getDate() + days)
  return n
}

export function formatISOToLabel(isoDate: string, format: "EEE" | "d") {
  const d = new Date(isoDate + "T00:00:00")
  if (format === "EEE") {
    // Mon, Tue...
    return d.toLocaleDateString(undefined, { weekday: "short" })
  }
  if (format === "d") {
    return d.getDate().toString()
  }
  return isoDate
}

export function startOfMonthISO(year: number, month1to12: number) {
  const d = new Date(Date.UTC(year, month1to12 - 1, 1))
  return toISO(d)
}

export function daysInMonth(year: number, month1to12: number) {
  return new Date(year, month1to12, 0).getDate()
}

function toISO(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}
