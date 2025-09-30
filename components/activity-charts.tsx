"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  useActivityStore,
  startOfWeekISO,
  addDaysISO,
  formatISOToLabel,
  startOfMonthISO,
  daysInMonth,
} from "@/hooks/use-activity-store"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis, Legend } from "recharts"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

type Props = { selectedDate: string }

export default function ActivityCharts({ selectedDate }: Props) {
  const [monthPicker, setMonthPicker] = useState(selectedDate.slice(0, 7)) // YYYY-MM
  const { logs, categories } = useActivityStore()

  // Daily by category for selected date
  const dailyByCategory = useMemo(() => {
    const map = new Map<string, number>()
    for (const c of categories) map.set(c, 0)
    logs
      .filter((l) => l.date === selectedDate)
      .forEach((l) => map.set(l.category, (map.get(l.category) || 0) + l.durationMins))
    return Array.from(map.entries()).map(([category, mins]) => ({ category, mins }))
  }, [logs, selectedDate, categories])

  // Weekly totals per day (Mon-Sun) for the week containing selectedDate
  const weeklyTrend = useMemo(() => {
    const start = startOfWeekISO(selectedDate)
    const days = [...Array(7)].map((_, i) => addDaysISO(start, i))
    return days.map((d) => ({
      day: formatISOToLabel(d, "EEE"),
      mins: logs.filter((l) => l.date === d).reduce((a, l) => a + l.durationMins, 0),
    }))
  }, [logs, selectedDate])

  // Monthly aggregation by category for selected month
  const monthlyByCategory = useMemo(() => {
    const [y, m] = monthPicker.split("-").map(Number)
    const start = startOfMonthISO(y, m)
    const count = daysInMonth(y, m)
    const inMonth = new Set([...Array(count)].map((_, i) => addDaysISO(start, i)))
    const map = new Map<string, number>()
    for (const c of categories) map.set(c, 0)
    logs
      .filter((l) => inMonth.has(l.date))
      .forEach((l) => map.set(l.category, (map.get(l.category) || 0) + l.durationMins))
    return Array.from(map.entries()).map(([category, mins]) => ({ category, mins }))
  }, [logs, monthPicker, categories])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Charts</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <Tabs defaultValue="daily" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="daily">Daily</TabsTrigger>
            <TabsTrigger value="weekly">Weekly</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
          </TabsList>

          <TabsContent value="daily" className="space-y-3">
            <ChartContainer
              config={{
                mins: { label: "Minutes", color: "hsl(var(--chart-1))" },
              }}
              className="h-[320px]"
            >
              <BarChart data={dailyByCategory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend />
                <Bar dataKey="mins" name="Minutes" fill="var(--color-mins)" radius={4} />
              </BarChart>
            </ChartContainer>
          </TabsContent>

          <TabsContent value="weekly" className="space-y-3">
            <ChartContainer
              config={{
                mins: { label: "Minutes", color: "hsl(var(--chart-2))" },
              }}
              className="h-[320px]"
            >
              <LineChart data={weeklyTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="mins"
                  name="Minutes"
                  stroke="var(--color-mins)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ChartContainer>
          </TabsContent>

          <TabsContent value="monthly" className="space-y-4">
            <div className="grid w-full max-w-xs gap-1">
              <Label htmlFor="month">Month</Label>
              <Input id="month" type="month" value={monthPicker} onChange={(e) => setMonthPicker(e.target.value)} />
            </div>
            <ChartContainer
              config={{
                mins: { label: "Minutes", color: "hsl(var(--chart-3))" },
              }}
              className="h-[320px]"
            >
              <BarChart data={monthlyByCategory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend />
                <Bar dataKey="mins" name="Minutes" fill="var(--color-mins)" radius={4} />
              </BarChart>
            </ChartContainer>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
