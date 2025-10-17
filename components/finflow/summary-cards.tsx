"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function SummaryCards({
  income,
  expense,
  balance,
  alert,
  format,
}: {
  income: number
  expense: number
  balance: number
  alert?: string | null
  format: (n: number) => string
}) {
  const items = [
    { title: "Total Income", value: income, testId: "income" },
    { title: "Total Expense", value: expense, testId: "expense" },
    { title: "Balance", value: balance, testId: "balance" },
  ]

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {items.map((i) => (
        <Card key={i.title}>
          <CardHeader>
            <CardTitle className="text-sm font-medium">{i.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold" data-testid={i.testId}>
              {format(i.value)}
            </p>
          </CardContent>
        </Card>
      ))}
      {alert ? (
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Alert</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-pretty">{alert}</p>
          </CardContent>
        </Card>
      ) : null}
    </section>
  )
}
