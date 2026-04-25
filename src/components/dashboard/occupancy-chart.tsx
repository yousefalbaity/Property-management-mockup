'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface DataPoint {
  name: string
  total: number
  occupied: number
}

export function OccupancyChart({ data }: { data: DataPoint[] }) {
  const chartData = data.map((d) => ({
    ...d,
    name: d.name.length > 12 ? d.name.slice(0, 12) + '…' : d.name,
    rate: d.total > 0 ? Math.round((d.occupied / d.total) * 100) : 0,
  }))

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Property Occupancy</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
            <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={90} />
            <Tooltip
              formatter={(value: number) => [`${value}%`, 'Occupancy']}
              contentStyle={{
                borderRadius: '8px',
                border: '1px solid hsl(var(--border))',
                background: 'hsl(var(--card))',
              }}
            />
            <Bar dataKey="rate" radius={[0, 4, 4, 0]} maxBarSize={20}>
              {chartData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.rate >= 80 ? '#22c55e' : entry.rate >= 50 ? '#be7d47' : '#ef4444'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
