"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Transaction } from "@/lib/finance"

export function TransactionsTable({
  transactions,
  onEdit,
  onDelete,
  format,
}: {
  transactions: Transaction[]
  onEdit: (t: Transaction) => void
  onDelete: (id: string) => void
  format: (n: number) => string
}) {
  return (
    <Card>
      <CardHeader className="flex items-center justify-between gap-2 md:flex-row">
        <CardTitle className="text-base">Transactions</CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="px-2 py-2 text-left font-medium">Date</th>
              <th className="px-2 py-2 text-left font-medium">Type</th>
              <th className="px-2 py-2 text-left font-medium">Category</th>
              <th className="px-2 py-2 text-right font-medium">Amount</th>
              <th className="px-2 py-2 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr>
                <td className="px-2 py-4 text-muted-foreground" colSpan={5}>
                  No transactions yet.
                </td>
              </tr>
            ) : (
              transactions.map((t) => (
                <tr key={t.id} className="border-b">
                  <td className="px-2 py-2">{new Date(t.date).toLocaleDateString()}</td>
                  <td className="px-2 py-2 capitalize">{t.type}</td>
                  <td className="px-2 py-2">{t.category}</td>
                  <td className="px-2 py-2 text-right">{format(t.amount)}</td>
                  <td className="px-2 py-2">
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="secondary" onClick={() => onEdit(t)}>
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => onDelete(t.id)}
                        className="text-destructive-foreground"
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </CardContent>
    </Card>
  )
}
