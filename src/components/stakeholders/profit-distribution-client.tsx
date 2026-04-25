'use client'

import { useState } from 'react'
import { Plus, PieChart, CheckCircle, Download, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatDate } from '@/lib/utils'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

interface Distribution {
  id: string
  periodStart: Date
  periodEnd: Date
  totalIncome: number
  totalExpenses: number
  netProfit: number
  frequency: string
  status: string
  releasedAt?: Date | null
  property?: { name: string } | null
  receipts: Array<{
    id: string
    stakeholderId: string
    sharePercentage: number
    shareAmount: number
    isPaid: boolean
    stakeholder: { name: string; email?: string | null }
  }>
}

export function ProfitDistributionClient({ distributions, properties }: { distributions: Distribution[]; properties: any[] }) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [releaseId, setReleaseId] = useState<string | null>(null)
  const [releasing, setReleasing] = useState(false)
  const [creating, setCreating] = useState(false)
  const [newDist, setNewDist] = useState({ periodStart: '', periodEnd: '', propertyId: '', frequency: 'MONTHLY' })

  const handleCreate = async () => {
    if (!newDist.periodStart || !newDist.periodEnd) { toast.error('Period is required'); return }
    setCreating(true)
    try {
      const res = await fetch('/api/distributions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDist),
      })
      const json = await res.json()
      if (!res.ok) { toast.error(json.error ?? 'Failed'); return }
      toast.success('Distribution created')
      setShowForm(false)
      router.refresh()
    } finally { setCreating(false) }
  }

  const handleRelease = async () => {
    if (!releaseId) return
    setReleasing(true)
    try {
      const res = await fetch(`/api/distributions/${releaseId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'release' }),
      })
      if (!res.ok) throw new Error()
      toast.success('Distribution released and emails sent')
      router.refresh()
    } catch { toast.error('Failed to release') }
    finally { setReleasing(false); setReleaseId(null) }
  }

  const handleDownloadPdf = async (distributionId: string, receiptId: string, stakeholderName: string) => {
    try {
      const res = await fetch(`/api/distributions/${distributionId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate-pdf', receiptId }),
      })
      if (!res.ok) throw new Error()
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `report-${stakeholderName.replace(/\s/g, '_')}.pdf`
      a.click()
    } catch { toast.error('Failed to generate PDF') }
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Profit Distribution</h1>
          <p className="page-subtitle">{distributions.length} distribution period{distributions.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4" /> New Distribution
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader><CardTitle className="text-base">Calculate New Distribution</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Input label="Period Start" type="date" value={newDist.periodStart} onChange={(e) => setNewDist((d) => ({ ...d, periodStart: e.target.value }))} />
              <Input label="Period End" type="date" value={newDist.periodEnd} onChange={(e) => setNewDist((d) => ({ ...d, periodEnd: e.target.value }))} />
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Property (optional)</label>
                <Select onValueChange={(v) => setNewDist((d) => ({ ...d, propertyId: v }))}>
                  <SelectTrigger><SelectValue placeholder="All properties" /></SelectTrigger>
                  <SelectContent>
                    {properties.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Frequency</label>
                <Select defaultValue="MONTHLY" onValueChange={(v) => setNewDist((d) => ({ ...d, frequency: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['MONTHLY', 'QUARTERLY', 'SEMI_ANNUALLY', 'ANNUALLY'].map((f) => (
                      <SelectItem key={f} value={f}>{f.replace('_', ' ')}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={handleCreate} loading={creating}>Calculate & Create</Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {distributions.map((dist) => (
          <Card key={dist.id}>
            <CardContent className="pt-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{formatDate(dist.periodStart)} — {formatDate(dist.periodEnd)}</h3>
                    <Badge variant={dist.status === 'RELEASED' ? 'success' : 'warning'}>
                      {dist.status}
                    </Badge>
                  </div>
                  {dist.property && <p className="text-sm text-muted-foreground mt-0.5">{dist.property.name}</p>}
                  <div className="flex gap-4 mt-2 text-sm">
                    <span>Income: <strong>{formatCurrency(dist.totalIncome)}</strong></span>
                    <span>Expenses: <strong>{formatCurrency(dist.totalExpenses)}</strong></span>
                    <span className="text-emerald-600">Net: <strong>{formatCurrency(dist.netProfit)}</strong></span>
                  </div>
                </div>
                {dist.status === 'PENDING' && (
                  <Button onClick={() => setReleaseId(dist.id)} size="sm">
                    <Send className="w-4 h-4" /> Release Distribution
                  </Button>
                )}
              </div>

              {/* Receipts table */}
              {dist.receipts.length > 0 && (
                <div className="mt-4 rounded-lg border overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/50 border-b">
                        <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Stakeholder</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Share %</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Amount</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {dist.receipts.map((r) => (
                        <tr key={r.id}>
                          <td className="px-4 py-2">{r.stakeholder.name}</td>
                          <td className="px-4 py-2">{r.sharePercentage.toFixed(2)}%</td>
                          <td className="px-4 py-2 font-semibold text-emerald-600">{formatCurrency(r.shareAmount)}</td>
                          <td className="px-4 py-2 text-right">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => handleDownloadPdf(dist.id, r.id, r.stakeholder.name)}
                              title="Download PDF report"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {distributions.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <PieChart className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No distributions yet.</p>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!releaseId}
        onOpenChange={(o) => !o && setReleaseId(null)}
        title="Release Distribution"
        description="This will mark the distribution as released and send PDF reports to all stakeholders with email addresses. This cannot be undone."
        confirmLabel="Release"
        variant="default"
        onConfirm={handleRelease}
        loading={releasing}
      />
    </div>
  )
}
