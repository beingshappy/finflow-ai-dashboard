"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type Goal = {
  id: string
  title: string
  target: number
  saved: number
}

const KEY = "finflow:goals:v1"

function loadGoals(): Goal[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Goal[]) : []
  } catch {
    return []
  }
}

function saveGoals(goals: Goal[]) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(KEY, JSON.stringify(goals))
}

export function Goals({ currency, format }: { currency: string; format: (n: number) => string }) {
  const [goals, setGoals] = useState<Goal[]>([])
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [target, setTarget] = useState<number>(0)
  const [saved, setSaved] = useState<number>(0)

  useEffect(() => {
    setGoals(loadGoals())
  }, [])

  useEffect(() => {
    saveGoals(goals)
  }, [goals])

  function addGoal() {
    if (!title || target <= 0) return
    setGoals((prev) => [{ id: crypto.randomUUID(), title, target, saved: Math.max(0, saved) }, ...prev])
    setTitle("")
    setTarget(0)
    setSaved(0)
    setOpen(false)
  }

  function removeGoal(id: string) {
    setGoals((prev) => prev.filter((g) => g.id !== id))
  }

  function updateSaved(id: string, next: number) {
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, saved: Math.max(0, Math.min(next, g.target)) } : g)))
  }

  const totalProgress = useMemo(() => {
    const t = goals.reduce((s, g) => s + g.target, 0)
    const s = goals.reduce((s, g) => s + g.saved, 0)
    return { t, s }
  }, [goals])

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-balance text-lg font-semibold">Goals</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground">Add Goal</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create a Goal</DialogTitle>
            </DialogHeader>
            <div className="grid gap-3">
              <div className="grid gap-2">
                <Label>Title</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Buy iPhone" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-2">
                  <Label>Target ({currency})</Label>
                  <Input
                    type="number"
                    inputMode="decimal"
                    value={target || ""}
                    onChange={(e) => setTarget(Number.parseFloat(e.target.value) || 0)}
                    placeholder="100000"
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Saved ({currency})</Label>
                  <Input
                    type="number"
                    inputMode="decimal"
                    value={saved || ""}
                    onChange={(e) => setSaved(Number.parseFloat(e.target.value) || 0)}
                    placeholder="20000"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  onClick={addGoal}
                  disabled={!title || target <= 0}
                  className="bg-primary text-primary-foreground"
                >
                  Save Goal
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-6">
          <Ring value={totalProgress.t ? (totalProgress.s / totalProgress.t) * 100 : 0} />
          <div className="text-sm">
            <div>Saved: {format(totalProgress.s)}</div>
            <div>Target: {format(totalProgress.t)}</div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {goals.length === 0 ? (
          <p className="text-sm text-muted-foreground">No goals yet. Create your first one!</p>
        ) : (
          goals.map((g) => (
            <Card key={g.id}>
              <CardHeader className="flex items-center justify-between gap-2 md:flex-row">
                <CardTitle className="text-base">{g.title}</CardTitle>
                <Button variant="destructive" size="sm" onClick={() => removeGoal(g.id)}>
                  Delete
                </Button>
              </CardHeader>
              <CardContent className="flex items-center gap-6">
                <Ring value={g.target ? (g.saved / g.target) * 100 : 0} />
                <div className="w-full space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Saved: </span>
                    {format(g.saved)} / {format(g.target)}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="number"
                      inputMode="decimal"
                      value={g.saved || ""}
                      onChange={(e) => updateSaved(g.id, Number.parseFloat(e.target.value) || 0)}
                      aria-label="Update saved amount"
                    />
                    <Button onClick={() => updateSaved(g.id, g.target)} variant="secondary">
                      Mark Complete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </section>
  )
}

function Ring({ value }: { value: number }) {
  const size = 72
  const stroke = 8
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const offset = c - (Math.min(100, Math.max(0, value)) / 100) * c

  return (
    <svg width={size} height={size} role="img" aria-label={`Progress ${Math.round(value)} percent`}>
      <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--muted)" strokeWidth={stroke} fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="var(--color-chart-2)"
        strokeWidth={stroke}
        fill="none"
        strokeDasharray={c}
        strokeDashoffset={offset}
        strokeLinecap="round"
      />
      <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fontSize="12" fill="var(--foreground)">
        {Math.round(value)}%
      </text>
    </svg>
  )
}
