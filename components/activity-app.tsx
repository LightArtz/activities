"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import ActivityForm from "./activity-form"
import ActivityList from "./activity-list"
import ActivityCharts from "./activity-charts"
import { useActivityStore, getTodayISO } from "@/hooks/use-activity-store"

export default function ActivityApp() {
  const [selectedDate, setSelectedDate] = useState<string>(getTodayISO())
  const { logs } = useActivityStore()

  const totalMinsForDay = logs.filter((l) => l.date === selectedDate).reduce((acc, l) => acc + l.durationMins, 0)

  return (
    <div className="mx-auto max-w-5xl p-6">
      <header className="mb-6">
        <div className={cn("rounded-lg border bg-card", "p-4 md:p-5")}>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-balance text-2xl font-semibold tracking-tight">Daily Activity Logger</h1>
              <p className="text-muted-foreground">Log what you did and see where your time goes.</p>
            </div>
            <div className="flex items-end gap-3">
              <div className="grid gap-1">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-[14rem]"
                />
              </div>
              <div className="grid gap-1">
                <Label>Total</Label>
                <div className="h-10 rounded-md border bg-background px-3 py-2 text-sm text-muted-foreground flex items-center">
                  {formatMins(totalMinsForDay)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <Tabs defaultValue="log" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="log">Log</TabsTrigger>
          <TabsTrigger value="list">Day View</TabsTrigger>
          <TabsTrigger value="charts">Charts</TabsTrigger>
        </TabsList>

        <TabsContent value="log">
          <Card>
            <CardHeader>
              <CardTitle>Add an activity</CardTitle>
            </CardHeader>
            <CardContent>
              <ActivityForm selectedDate={selectedDate} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="list">
          <Card>
            <CardHeader>
              <CardTitle>Entries for {selectedDate}</CardTitle>
            </CardHeader>
            <CardContent>
              <ActivityList selectedDate={selectedDate} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="charts">
          <ActivityCharts selectedDate={selectedDate} />
        </TabsContent>
      </Tabs>

      <footer className="mt-10 text-center text-xs text-muted-foreground">Built for simple, joyful tracking.</footer>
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
