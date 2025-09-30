"use client"

import type React from "react"

import { useMemo, useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useActivityStore, minutesBetween, defaultCategories } from "@/hooks/use-activity-store"
import { Card, CardContent } from "@/components/ui/card"

type Props = {
  selectedDate: string
}

export default function ActivityForm({ selectedDate }: Props) {
  const { addLog, categories, addCategory } = useActivityStore()
  const [start, setStart] = useState("")
  const [end, setEnd] = useState("")
  const [category, setCategory] = useState(categories[0] ?? defaultCategories[0])
  const [note, setNote] = useState("")
  const [newCat, setNewCat] = useState("")

  const canSubmit = useMemo(() => {
    if (!start || !end || !category) return false
    const mins = minutesBetween(start, end)
    return mins > 0
  }, [start, end, category])

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    const durationMins = minutesBetween(start, end)
    addLog({
      date: selectedDate,
      start,
      end,
      category,
      note: note.trim() || undefined,
      durationMins,
    })
    setStart("")
    setEnd("")
    setNote("")
  }

  function onAddCategory() {
    const c = newCat.trim()
    if (!c) return
    addCategory(c)
    setCategory(c)
    setNewCat("")
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="grid gap-1">
          <Label htmlFor="start">Start</Label>
          <Input id="start" type="time" value={start} onChange={(e) => setStart(e.target.value)} />
        </div>
        <div className="grid gap-1">
          <Label htmlFor="end">End</Label>
          <Input id="end" type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
        </div>
        <div className="grid gap-1">
          <Label>Category</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1">
          <Label>&nbsp;</Label>
          <Button type="submit" disabled={!canSubmit} className="w-full">
            Add Activity
          </Button>
        </div>
      </div>

      <div className="grid gap-1">
        <Label htmlFor="note">Note (optional)</Label>
        <Textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Quick details..." />
      </div>

      <Card className="border-dashed">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:items-end">
            <div className="grid gap-1 md:col-span-2">
              <Label htmlFor="new-cat">Add new category</Label>
              <Input
                id="new-cat"
                placeholder="e.g. Reading"
                value={newCat}
                onChange={(e) => setNewCat(e.target.value)}
              />
            </div>
            <Button type="button" variant="secondary" onClick={onAddCategory}>
              Add Category
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}
