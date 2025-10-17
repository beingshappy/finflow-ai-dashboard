"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import type { Transaction, TxCategory, TxType } from "@/lib/finance"
import { DEFAULT_CATEGORIES } from "@/lib/finance"

export function TransactionForm({
  onSubmit,
  editing,
  triggerLabel = "Add Transaction",
}: {
  onSubmit: (tx: Transaction) => void
  editing?: Transaction | null
  triggerLabel?: string
}) {
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState<number>(0)
  const [type, setType] = useState<TxType>("expense")
  const [category, setCategory] = useState<TxCategory>("Food")
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState<string>("")

  useEffect(() => {
    if (editing) {
      setAmount(editing.amount)
      setType(editing.type)
      setCategory(editing.category)
      setDate(new Date(editing.date).toISOString().slice(0, 10))
      setNotes(editing.notes || "")
      setOpen(true)
    }
  }, [editing])

  const valid = useMemo(() => amount > 0 && !!category && !!type && !!date, [amount, category, type, date])

  function handleSave() {
    if (!valid) return
    const payload: Transaction = {
      id: editing?.id ?? crypto.randomUUID(),
      amount: Number(amount),
      category,
      type,
      date: new Date(date).toISOString(),
      notes: notes?.trim() || undefined,
    }
    onSubmit(payload)
    setOpen(false)
    if (!editing) {
      setAmount(0)
      setType("expense")
      setCategory("Food")
      setDate(new Date().toISOString().slice(0, 10))
      setNotes("")
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild={!editing}>
        {!editing ? (
          <Button className="bg-primary text-primary-foreground hover:opacity-90">{triggerLabel}</Button>
        ) : null}
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit Transaction" : "Add Transaction"}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label>Amount</Label>
            <Input
              inputMode="decimal"
              type="number"
              value={amount || ""}
              onChange={(e) => setAmount(Number.parseFloat(e.target.value) || 0)}
              placeholder="Enter amount"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="grid gap-2">
              <Label>Type</Label>
              <Select value={type} onValueChange={(v: TxType) => setType(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2 md:col-span-2">
              <Label>Category</Label>
              <Select value={category} onValueChange={(v: TxCategory) => setCategory(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {DEFAULT_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-2">
            <Label>Date</Label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="grid gap-2">
            <Label>Notes</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button disabled={!valid} onClick={handleSave} className="bg-primary text-primary-foreground">
              Save
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
