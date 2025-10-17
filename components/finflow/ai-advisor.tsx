"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Transaction } from "@/lib/finance"

export function AIAdvisor({ transactions, month }: { transactions: Transaction[]; month?: string }) {
  const [loading, setLoading] = useState(false)
  const [text, setText] = useState<string>("")

  async function handleAnalyze() {
    setLoading(true)
    try {
      const res = await fetch("/api/ai-advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactions, month }),
      })
      const data = await res.json()
      setText(data?.advice || "No advice generated.")
    } catch (e) {
      setText("There was an error generating advice.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader className="flex items-center justify-between md:flex-row">
        <CardTitle className="text-base">AI Spending Advisor</CardTitle>
        <Button onClick={handleAnalyze} disabled={loading} className="bg-primary text-primary-foreground">
          {loading ? "Analyzing..." : "Analyze my spending"}
        </Button>
      </CardHeader>
      <CardContent>
        {text ? (
          <div className="rounded-md border bg-card p-3 text-sm leading-relaxed">{text}</div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Get personalized insights like {"'"}You spent 45% on Food this month, consider reducing Entertainment by
            ₹2000.
            {"'"}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
