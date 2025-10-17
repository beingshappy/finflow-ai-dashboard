export type TxType = "income" | "expense"

export type TxCategory = "Food" | "Travel" | "Shopping" | "Bills" | "Entertainment" | "Salary" | "Freelance" | "Other"

export interface Transaction {
  id: string
  amount: number
  category: TxCategory
  type: TxType
  date: string // ISO string
  notes?: string
}

export const DEFAULT_CATEGORIES: TxCategory[] = [
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Entertainment",
  "Salary",
  "Freelance",
  "Other",
]

// Month key like "2025-10"
export function getMonthKey(d: Date | string) {
  const date = typeof d === "string" ? new Date(d) : d
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
}

export function summarize(transactions: Transaction[], monthKey?: string) {
  const txs = monthKey ? transactions.filter((t) => getMonthKey(t.date) === monthKey) : transactions
  const income = txs.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0)
  const expense = txs.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0)
  const balance = income - expense

  const byCategory = new Map<TxCategory, number>()
  for (const c of DEFAULT_CATEGORIES) byCategory.set(c, 0)
  for (const t of txs) {
    if (t.type === "expense") {
      byCategory.set(t.category, (byCategory.get(t.category) || 0) + t.amount)
    }
  }

  return { income, expense, balance, byCategory }
}

export function monthlyTrend(transactions: Transaction[]) {
  const map = new Map<string, { income: number; expense: number }>()
  for (const t of transactions) {
    const k = getMonthKey(t.date)
    if (!map.has(k)) map.set(k, { income: 0, expense: 0 })
    const row = map.get(k)!
    if (t.type === "income") row.income += t.amount
    else row.expense += t.amount
  }
  const sortedKeys = Array.from(map.keys()).sort()
  return sortedKeys.map((k) => ({ month: k, ...map.get(k)! }))
}

export function categoryBreakdown(transactions: Transaction[], monthKey?: string) {
  const { byCategory } = summarize(transactions, monthKey)
  return Array.from(byCategory.entries()).map(([name, value]) => ({ name, value }))
}

export function uniqueMonths(transactions: Transaction[]) {
  return Array.from(new Set(transactions.map((t) => getMonthKey(t.date)))).sort()
}
