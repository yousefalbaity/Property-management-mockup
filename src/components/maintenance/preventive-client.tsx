'use client'

import { useState } from 'react'
import { Plus, CalendarClock, AlertTriangle, CheckCircle, Clock, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { formatDate, formatCurrency } from '@/lib/utils'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

interface Schedule {
  id: string
  title: string
  description?: string | null
  frequency: string
  nextDueDate: Date
  lastDoneDate?: Date | null
  estimatedCost?: number | null
  vendorName?: string | null
  isOverdue: boolean
  daysUntilDue: number
  property: { name: string }
  workOrders: Array<{ id: string; status: string; scheduledDate: Date; completedDate?: Date | null; actualCost?: number | null }>
}

export function PreventiveClient({ schedules, properties }: { schedules: Schedule[]; properties: any[] }) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<Schedule | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [form, setForm] = useState({ propertyId: '', title: '', description: '', frequency: 'MONTHLY', nextDueDate: '', estimatedCost: '', vendorName: '' })

  const openCreate = () => {
    setEditItem(null)
    setForm({ propertyId: '', title: '', description: '', frequency: 'MONTHLY', nextDueDate: '', estimatedCost: '', vendorName: '' })
    setShowForm(true)
  }

  const openEdit = (s: Schedule) => {
    setEditItem(s)
    setForm({
      propertyId: (s as any).propertyId ?? '',
      title: s.title,
      description: s.description ?? '',
      frequency: s.frequency,
      nextDueDate: s.nextDueDate ? new Date(s.nextDueDate).toISOString().split('T')[0] : '',
      estimatedCost: s.estimatedCost?.toString() ?? '',
      vendorName: s.vendorName ?? '',
    })
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const payload = {
        propertyId: form.propertyId,
        title: form.title,
        description: form.description || undefined,
        frequency: form.frequency,
        nextDueDate: form.nextDueDate,
        estimatedCost: form.estimatedCost ? parseFloat(form.estimatedCost) : undefined,
        vendorName: form.vendorName || undefined,
      }
      const url = editItem ? `/api/preventive/${editItem.id}` : '/api/preventive'
      const method = editItem ? 'PUT' : 'POST'
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const json = await res.json()
      if (!res.ok) { toast.error(json.error ?? 'Failed'); return }
      toast.success(editItem ? 'Schedule updated' : 'Schedule created')
      setShowForm(false)
      router.refresh()
    } finally { setSubmitting(false) }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      await fetch(`/api/preventive/${deleteId}`, { method: 'DELETE' })
      toast.success('Schedule deleted')
      router.refresh()
    } finally { setDeleting(false); setDeleteId(null) }
  }

  const overdueCount = schedules.filter((s) => s.isOverdue).length
  const dueSoonCount = schedules.filter((s) => !s.isOverdue && s.daysUntilDue <= 14).length

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Preventive Maintenance</h1>
          <p className="page-subtitle">{schedules.length} schedule{schedules.length !== 1 ? 's' : ''} active</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" /> Add Schedule
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800">
          <p className="text-xs font-medium text-muted-foreground">Overdue</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{overdueCount}</p>
        </div>
        <div className="rounded-xl p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800">
          <p className="text-xs font-medium text-muted-foreground">Due in 14 days</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{dueSoonCount}</p>
        </div>
        <div className="rounded-xl p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800">
          <p className="text-xs font-medium text-muted-foreground">On schedule</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{schedules.length - overdueCount - dueSoonCount}</p>
        </div>
      </div>

      {/* Schedule cards */}
      <div className="space-y-3">
        {schedules.map((s) => (
          <div key={s.id} className={`rounded-xl border bg-card p-5 ${s.isOverdue ? 'border-red-200 dark:border-red-800' : s.daysUntilDue <= 14 ? 'border-amber-200 dark:border-amber-800' : ''}`}>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <CalendarClock className={`w-4 h-4 shrink-0 ${s.isOverdue ? 'text-red-500' : 'text-primary'}`} />
                  <h3 className="font-semibold text-sm">{s.title}</h3>
                  <Badge variant="outline" className="text-[10px]">{s.frequency.replace('_', ' ')}</Badge>
                  {s.isOverdue && <Badge variant="destructive" className="text-[10px]">OVERDUE</Badge>}
                  {!s.isOverdue && s.daysUntilDue <= 14 && <Badge variant="warning" className="text-[10px]">DUE SOON</Badge>}
                </div>
                <p className="text-xs text-muted-foreground mt-1 ml-6">{s.property.name}</p>
                {s.description && <p className="text-xs text-muted-foreground mt-0.5 ml-6">{s.description}</p>}
                <div className="flex flex-wrap gap-4 mt-2 ml-6 text-xs text-muted-foreground">
                  <span className={`flex items-center gap-1 ${s.isOverdue ? 'text-red-600 font-medium' : ''}`}>
                    <Clock className="w-3 h-3" />
                    Next: {formatDate(s.nextDueDate)}
                    {!s.isOverdue && ` (${s.daysUntilDue}d)`}
                    {s.isOverdue && ` (${Math.abs(s.daysUntilDue)}d ago)`}
                  </span>
                  {s.estimatedCost && <span>Est. cost: {formatCurrency(s.estimatedCost)}</span>}
                  {s.vendorName && <span>Vendor: {s.vendorName}</span>}
                  {s.lastDoneDate && <span>Last done: {formatDate(s.lastDoneDate)}</span>}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon-sm" onClick={() => openEdit(s)}><Pencil className="w-3.5 h-3.5" /></Button>
                <Button variant="ghost" size="icon-sm" className="text-destructive" onClick={() => setDeleteId(s.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            </div>

            {/* Recent work orders */}
            {s.workOrders.length > 0 && (
              <div className="mt-3 pt-3 border-t flex flex-wrap gap-2">
                {s.workOrders.map((wo) => (
                  <div key={wo.id} className="flex items-center gap-1.5 text-xs bg-muted rounded-full px-2.5 py-1">
                    {wo.status === 'COMPLETED' ? <CheckCircle className="w-3 h-3 text-emerald-500" /> : <Clock className="w-3 h-3 text-amber-500" />}
                    <span>{formatDate(wo.scheduledDate)}</span>
                    {wo.actualCost && <span>· {formatCurrency(wo.actualCost)}</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {schedules.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <CalendarClock className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No preventive maintenance schedules yet.</p>
          </div>
        )}
      </div>

      {/* Form dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent size="md">
          <DialogHeader>
            <DialogTitle>{editItem ? 'Edit Schedule' : 'New Preventive Maintenance Schedule'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-1.5">
                <label className="text-sm font-medium">Property</label>
                <Select defaultValue={form.propertyId} onValueChange={(v) => setForm((f) => ({ ...f, propertyId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select property" /></SelectTrigger>
                  <SelectContent>
                    {properties.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Input label="Title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. AC Filter Replacement" required />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Frequency</label>
                <Select defaultValue={form.frequency} onValueChange={(v) => setForm((f) => ({ ...f, frequency: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['MONTHLY', 'QUARTERLY', 'SEMI_ANNUALLY', 'ANNUALLY', 'CUSTOM'].map((f) => (
                      <SelectItem key={f} value={f}>{f.replace('_', ' ')}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Input label="Next Due Date" type="date" value={form.nextDueDate} onChange={(e) => setForm((f) => ({ ...f, nextDueDate: e.target.value }))} required />
              <Input label="Estimated Cost (SAR)" type="number" step="0.01" value={form.estimatedCost} onChange={(e) => setForm((f) => ({ ...f, estimatedCost: e.target.value }))} />
              <Input label="Vendor / Contractor" value={form.vendorName} onChange={(e) => setForm((f) => ({ ...f, vendorName: e.target.value }))} placeholder="Optional" />
              <div className="col-span-2">
                <Textarea label="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={2} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" loading={submitting}>{editItem ? 'Save Changes' : 'Create Schedule'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete Schedule"
        description="This will delete the schedule and all associated work orders."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
