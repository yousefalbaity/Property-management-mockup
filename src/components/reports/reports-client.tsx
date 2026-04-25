'use client'

import { useState } from 'react'
import { FileBarChart, Download, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import toast from 'react-hot-toast'

export function ReportsClient({ properties, tenants }: { properties: any[]; tenants: any[] }) {
  const [loading, setLoading] = useState<string | null>(null)
  const [filters, setFilters] = useState({
    propertyId: '',
    tenantId: '',
    status: '',
    dateFrom: '',
    dateTo: '',
  })

  const handleExport = async (type: string) => {
    setLoading(type)
    try {
      const body: any = {
        type,
        format: 'excel',
        ...(filters.propertyId && { propertyId: filters.propertyId }),
        ...(filters.tenantId && { tenantId: filters.tenantId }),
        ...(filters.status && { status: filters.status }),
        ...(filters.dateFrom && { dateFrom: filters.dateFrom }),
        ...(filters.dateTo && { dateTo: filters.dateTo }),
      }

      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!res.ok) throw new Error('Export failed')

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${type}-report-${new Date().toISOString().split('T')[0]}.xlsx`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('Report downloaded')
    } catch {
      toast.error('Export failed')
    } finally {
      setLoading(null)
    }
  }

  const reportTypes = [
    { id: 'payments', label: 'Payments Report', description: 'All payment records with status, dates, and amounts', icon: '💳' },
    { id: 'maintenance', label: 'Maintenance Report', description: 'Maintenance requests with costs, categories, and status', icon: '🔧' },
  ]

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="page-subtitle">Generate and export Excel reports</p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Filter className="w-4 h-4" /> Report Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Property</label>
              <Select onValueChange={(v) => setFilters((f) => ({ ...f, propertyId: v === 'all' ? '' : v }))}>
                <SelectTrigger><SelectValue placeholder="All properties" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All properties</SelectItem>
                  {properties.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Tenant</label>
              <Select onValueChange={(v) => setFilters((f) => ({ ...f, tenantId: v === 'all' ? '' : v }))}>
                <SelectTrigger><SelectValue placeholder="All tenants" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All tenants</SelectItem>
                  {tenants.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Status</label>
              <Select onValueChange={(v) => setFilters((f) => ({ ...f, status: v === 'all' ? '' : v }))}>
                <SelectTrigger><SelectValue placeholder="All statuses" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="PAID">Paid only</SelectItem>
                  <SelectItem value="OVERDUE">Overdue only</SelectItem>
                  <SelectItem value="PENDING">Pending only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Input
              label="From Date"
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setFilters((f) => ({ ...f, dateFrom: e.target.value }))}
            />
            <Input
              label="To Date"
              type="date"
              value={filters.dateTo}
              onChange={(e) => setFilters((f) => ({ ...f, dateTo: e.target.value }))}
            />
          </div>
        </CardContent>
      </Card>

      {/* Report types */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reportTypes.map((r) => (
          <Card key={r.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-5">
              <div className="flex items-start gap-4">
                <div className="text-3xl">{r.icon}</div>
                <div className="flex-1">
                  <h3 className="font-semibold">{r.label}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{r.description}</p>
                  <div className="flex gap-2 mt-4">
                    <Button
                      size="sm"
                      onClick={() => handleExport(r.id)}
                      loading={loading === r.id}
                    >
                      <Download className="w-4 h-4" /> Export Excel
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
