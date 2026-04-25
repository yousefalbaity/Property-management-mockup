'use client'

import { useEffect, useState } from 'react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import toast from 'react-hot-toast'
import { Plus, Trash2 } from 'lucide-react'

interface Props {
  open: boolean
  onOpenChange: (o: boolean) => void
  editData?: any
  properties: any[]
  onSuccess: () => void
}

export function StakeholderForm({ open, onOpenChange, editData, properties, onSuccess }: Props) {
  const isEdit = !!editData
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', nationalId: '', bankName: '', bankAccount: '', ibanNumber: '', notes: '' })
  const [shares, setShares] = useState<Array<{ propertyId: string; percentage: number }>>([])

  useEffect(() => {
    if (editData) {
      setForm({ name: editData.name ?? '', email: editData.email ?? '', phone: editData.phone ?? '', nationalId: editData.nationalId ?? '', bankName: editData.bankName ?? '', bankAccount: editData.bankAccount ?? '', ibanNumber: editData.ibanNumber ?? '', notes: editData.notes ?? '' })
      setShares(editData.shares?.map((s: any) => ({ propertyId: s.propertyId ?? s.property?.id ?? '', percentage: s.percentage })) ?? [])
    } else {
      setForm({ name: '', email: '', phone: '', nationalId: '', bankName: '', bankAccount: '', ibanNumber: '', notes: '' })
      setShares([])
    }
  }, [editData, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) { toast.error('Name is required'); return }
    setLoading(true)
    try {
      const url = isEdit ? `/api/stakeholders/${editData.id}` : '/api/stakeholders'
      const method = isEdit ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, shares }),
      })
      const json = await res.json()
      if (!res.ok) { toast.error(json.error ?? 'Failed'); return }
      toast.success(isEdit ? 'Stakeholder updated' : 'Stakeholder created')
      onOpenChange(false)
      onSuccess()
    } finally { setLoading(false) }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Stakeholder' : 'Add Stakeholder'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Input label="Full Name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Stakeholder name" required />
            </div>
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            <Input label="Phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            <Input label="National ID / Iqama" value={form.nationalId} onChange={(e) => setForm((f) => ({ ...f, nationalId: e.target.value }))} />
            <Input label="Bank Name" value={form.bankName} onChange={(e) => setForm((f) => ({ ...f, bankName: e.target.value }))} />
            <Input label="Bank Account" value={form.bankAccount} onChange={(e) => setForm((f) => ({ ...f, bankAccount: e.target.value }))} />
            <Input label="IBAN" value={form.ibanNumber} onChange={(e) => setForm((f) => ({ ...f, ibanNumber: e.target.value }))} placeholder="SA..." />
            <div className="sm:col-span-2">
              <Textarea label="Notes" value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} rows={2} />
            </div>
          </div>

          {/* Property shares */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium">Property Ownership Shares</p>
              <Button type="button" variant="outline" size="sm" onClick={() => setShares((s) => [...s, { propertyId: '', percentage: 0 }])}>
                <Plus className="w-3.5 h-3.5" /> Add Share
              </Button>
            </div>
            <div className="space-y-2">
              {shares.map((share, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <select
                    className="flex-1 h-9 rounded-lg border border-input bg-background px-3 text-sm"
                    value={share.propertyId}
                    onChange={(e) => setShares((s) => s.map((sh, j) => j === i ? { ...sh, propertyId: e.target.value } : sh))}
                  >
                    <option value="">Select property</option>
                    {properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    className="w-24 h-9 rounded-lg border border-input bg-background px-3 text-sm"
                    value={share.percentage}
                    onChange={(e) => setShares((s) => s.map((sh, j) => j === i ? { ...sh, percentage: parseFloat(e.target.value) || 0 } : sh))}
                    placeholder="%"
                  />
                  <Button type="button" variant="ghost" size="icon-sm" className="text-destructive" onClick={() => setShares((s) => s.filter((_, j) => j !== i))}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" loading={loading}>{isEdit ? 'Save Changes' : 'Create Stakeholder'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
