import type { Transaction } from "./finance"

const KEY = "finflow:transactions:v1"
const SETTINGS_KEY = "finflow:settings:v1"

export type FinflowSettings = {
  currency: string // e.g., 'INR' | 'USD' | 'EUR'
}

export function loadTransactions(): Transaction[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Transaction[]) : []
  } catch {
    return []
  }
}

export function saveTransactions(txs: Transaction[]) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(KEY, JSON.stringify(txs))
}

export function loadSettings(): FinflowSettings {
  if (typeof window === "undefined") return { currency: "INR" }
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY)
    if (!raw) return { currency: "INR" }
    const parsed = JSON.parse(raw) as Partial<FinflowSettings>
    return { currency: parsed.currency || "INR" }
  } catch {
    return { currency: "INR" }
  }
}

export function saveSettings(next: FinflowSettings) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next))
}
