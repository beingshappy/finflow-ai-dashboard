"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { Moon, Sun } from "lucide-react"

export function Topbar({
  months,
  value,
  onChange,
  currency,
  onCurrencyChange,
}: {
  months: string[]
  value?: string
  onChange: (m?: string) => void
  currency: string
  onCurrencyChange: (c: string) => void
}) {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <header className="w-full border-b bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          {/* Logo */}
          <img
            src="/logo.jpg"
            alt="FinFlow logo"
            width={32}
            height={32}
            className="h-8 w-8 rounded-md object-cover"
            crossOrigin="anonymous"
          />
          <span className="text-lg font-semibold">FinFlow</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Month filter */}
          <Select value={value ?? "all"} onValueChange={(v) => onChange(v === "all" ? undefined : v)}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Select month" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All months</SelectItem>
              {months.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Currency */}
          <Select value={currency} onValueChange={onCurrencyChange}>
            <SelectTrigger className="w-28">
              <SelectValue placeholder="Currency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="INR">INR</SelectItem>
              <SelectItem value="USD">USD</SelectItem>
              <SelectItem value="EUR">EUR</SelectItem>
            </SelectContent>
          </Select>

          {/* Theme toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              if (!mounted) return
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }}
            aria-label={
              mounted ? (resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode") : "Toggle theme"
            }
            aria-pressed={mounted ? resolvedTheme === "dark" : undefined}
          >
            {mounted ? (
              resolvedTheme === "dark" ? (
                <Sun className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Moon className="h-5 w-5" aria-hidden="true" />
              )
            ) : (
              // fallback icon to avoid layout shift before mount
              <Moon className="h-5 w-5" aria-hidden="true" />
            )}
            <span className="sr-only">Theme</span>
          </Button>

          {/* Profile */}
          <Avatar>
            <AvatarImage src="/avatars/user.jpg" alt="Your profile" />
            <AvatarFallback className="bg-secondary">FF</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  )
}
