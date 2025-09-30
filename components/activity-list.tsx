"use client"

import { useMemo } from "react"
import { useActivityStore } from "@/hooks/use-activity-store"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"

type Props = { selectedDate: string }

export default function ActivityList({ selectedDate }: Props) {
  const { logs, removeLog } = useActivityStore()
  const dayLogs = useMemo(
    () => logs.filter((l) => l.date === selectedDate).sort((a, b) => a.start.localeCompare(b.start)),
    [logs, selectedDate],
  )

  if (dayLogs.length === 0) {
    return <div className="text-center text-muted-foreground">No entries yet for this date.</div>
  }

  return (
    <div className="grid gap-3">
      {dayLogs.map((l) => (
        <Card key={l.id}>
          <CardContent className="flex flex-col gap-2 py-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col">
              <div className="flex items-center gap-3">
                <Badge variant="secondary">{l.category}</Badge>
                <span className="font-mono text-sm tabular-nums text-muted-foreground">
                  {l.start} – {l.end}
                </span>
                <Separator orientation="vertical" className="h-4" />
                <span className="font-medium">{formatMins(l.durationMins)}</span>
              </div>
              {l.note ? <p className="text-sm text-muted-foreground">{l.note}</p> : null}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="destructive" onClick={() => removeLog(l.id)}>
                Delete
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function formatMins(mins: number) {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}
