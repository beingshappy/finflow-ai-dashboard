"use client"

import type React from "react"

import { useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Topbar } from "./topbar"
import { SummaryCards } from "./summary-cards"
import { TransactionForm } from "./transaction-form"
import { TransactionsTable } from "./transactions-table"
import { Charts } from "./charts"
import { AIAdvisor } from "./ai-advisor"
import { loadTransactions, saveTransactions, loadSettings, saveSettings } from "@/lib/storage"
import { categoryBreakdown, getMonthKey, monthlyTrend, summarize, type Transaction } from "@/lib/finance"
import { ExportReport } from "./export-report"
import { Goals } from "./goals"

export default function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [month, setMonth] = useState<string | undefined>(undefined)
  const [currency, setCurrency] = useState<string>("INR")
  const reportRef = useRef<HTMLDivElement>(null)

  // Section refs
  const homeRef = useRef<HTMLDivElement>(null)
  const analyticsRef = useRef<HTMLDivElement>(null)
  const goalsRef = useRef<HTMLDivElement>(null)
  const settingsRef = useRef<HTMLDivElement>(null)

  function scrollTo(ref: React.RefObject<HTMLElement>) {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  // Initialize from localStorage
  useEffect(() => {
    const initial = loadTransactions()
    setTransactions(initial)
    const s = loadSettings()
    setCurrency(s.currency || "INR")
  }, [])

  // Persist to localStorage
  useEffect(() => {
    saveTransactions(transactions)
  }, [transactions])

  // Persist currency setting
  useEffect(() => {
    saveSettings({ currency })
  }, [currency])

  // Month list and filtered data
  const months = useMemo(() => {
    const arr = Array.from(new Set(transactions.map((t) => getMonthKey(t.date)))).sort()
    return arr
  }, [transactions])

  const filtered = useMemo(
    () => (month ? transactions.filter((t) => getMonthKey(t.date) === month) : transactions),
    [transactions, month],
  )

  const { income, expense, balance } = useMemo(() => summarize(filtered), [filtered])

  const alert = useMemo(() => {
    const foodSpend = filtered
      .filter((t) => t.type === "expense" && t.category === "Food")
      .reduce((s, t) => s + t.amount, 0)
    if (income > 0 && foodSpend / Math.max(income, 1) > 0.4) {
      return "You overspent in Food this period."
    }
    return null
  }, [filtered, income])

  function upsert(tx: Transaction) {
    setTransactions((prev) => {
      const exists = prev.some((p) => p.id === tx.id)
      if (exists) return prev.map((p) => (p.id === tx.id ? tx : p))
      return [tx, ...prev].sort((a, b) => +new Date(b.date) - +new Date(a.date))
    })
    setEditing(null)
  }

  function remove(id: string) {
    setTransactions((prev) => prev.filter((p) => p.id !== id))
  }

  const pie = useMemo(() => categoryBreakdown(filtered, month), [filtered, month])
  const trend = useMemo(() => monthlyTrend(transactions), [transactions])

  const format = useMemo(() => {
    try {
      const nf = new Intl.NumberFormat(undefined, { style: "currency", currency })
      return (n: number) => nf.format(n)
    } catch {
      return (n: number) => `${currency} ${n.toLocaleString()}`
    }
  }, [currency])

  return (
    <div className="flex min-h-dvh flex-col">
      <Topbar months={months} value={month} onChange={setMonth} currency={currency} onCurrencyChange={setCurrency} />

      <div className="mx-auto w-full max-w-6xl px-4 py-6">
        {/* Export button */}
        <div className="mb-3 flex items-center justify-end">
          <ExportReport targetRef={reportRef} />
        </div>

        {/* Nav */}
        <div className="mb-4">
          <nav aria-label="Primary" className="flex items-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => scrollTo(homeRef)}>
              Home
            </Button>
            <Button size="sm" variant="secondary" onClick={() => scrollTo(analyticsRef)}>
              Analytics
            </Button>
            <Button size="sm" variant="secondary" onClick={() => scrollTo(goalsRef)}>
              Goals
            </Button>
            <Button size="sm" variant="secondary" onClick={() => scrollTo(settingsRef)}>
              Settings
            </Button>
          </nav>
        </div>

        <div ref={reportRef}>
          {/* Home section */}
          <div ref={homeRef} aria-label="Home section">
            <SummaryCards income={income} expense={expense} balance={balance} alert={alert} format={format} />

            <div className="mt-4 flex items-center justify-between">
              <h2 className="text-balance text-lg font-semibold">Your Data</h2>
              <TransactionForm onSubmit={upsert} />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
              <Card className="lg:col-span-2">
                <TransactionsTable transactions={filtered} onEdit={setEditing} onDelete={remove} format={format} />
              </Card>
              <Card className="lg:col-span-1">
                <AIAdvisor transactions={filtered} month={month} />
              </Card>
            </div>
          </div>

          <Separator className="my-6" />

          {/* Analytics section */}
          <div ref={analyticsRef} aria-label="Analytics section">
            <Charts pie={pie} trend={trend} />
          </div>

          <Separator className="my-6" />

          {/* Goals section */}
          <div ref={goalsRef} aria-label="Goals section">
            <Goals currency={currency} format={format} />
          </div>

          <Separator className="my-6" />

          {/* Settings section (basic) */}
          <div ref={settingsRef} aria-label="Settings section" className="space-y-2">
            <h2 className="text-balance text-lg font-semibold">Settings</h2>
            <p className="text-sm text-muted-foreground">
              Adjust your preferences using the controls in the top bar (month, currency, and theme).
            </p>
          </div>
        </div>

        {editing ? <TransactionForm onSubmit={upsert} editing={editing} triggerLabel="Edit Transaction" /> : null}
      </div>
    </div>
  )
}
