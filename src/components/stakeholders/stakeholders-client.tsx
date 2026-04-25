'use client'

import { useState } from 'react'
import { Plus, Handshake, Pencil, UserX, PieChart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DataTable } from '@/components/shared/data-table'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { StakeholderForm } from './stakeholder-form'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

interface Stakeholder {
  id: string
  name: string
  email?: string | null
  phone?: string | null
  isActive: boolean
  shares: Array<{ percentage: number; property: { name: string } }>
  _count: { receipts: number }
}

export function StakeholdersClient({ stakeholders, properties }: { stakeholders: Stakeholder[]; properties: any[] }) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<Stakeholder | null>(null)
  const [deactivateId, setDeactivateId] = useState<string | null>(null)
  const [acting, setActing] = useState(false)

  const handleDeactivate = async () => {
    if (!deactivateId) return
    setActing(true)
    try {
      await fetch(`/api/stakeholders/${deactivateId}`, { method: 'DELETE' })
      toast.success('Stakeholder deactivated')
      router.refresh()
    } finally { setActing(false); setDeactivateId(null) }
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Stakeholders</h1>
          <p className="page-subtitle">{stakeholders.length} active stakeholders</p>
        </div>
        <Button onClick={() => { setEditItem(null); setShowForm(true) }}>
          <Plus className="w-4 h-4" /> Add Stakeholder
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {stakeholders.map((s) => (
          <div key={s.id} className="rounded-xl border bg-card p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                  {s.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold">{s.name}</p>
                  {s.email && <p className="text-xs text-muted-foreground">{s.email}</p>}
                  {s.phone && <p className="text-xs text-muted-foreground">{s.phone}</p>}
                </div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon-sm" onClick={() => { setEditItem(s as any); setShowForm(true) }}>
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button variant="ghost" size="icon-sm" className="text-destructive" onClick={() => setDeactivateId(s.id)}>
                  <UserX className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            {s.shares.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                  <PieChart className="w-3 h-3" /> Property Shares
                </p>
                {s.shares.map((sh, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-muted-foreground truncate">{sh.property.name}</span>
                    <span className="font-semibold text-primary">{sh.percentage}%</span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-3 pt-3 border-t text-xs text-muted-foreground">
              {s._count.receipts} distribution receipt{s._count.receipts !== 1 ? 's' : ''}
            </div>
          </div>
        ))}
        {stakeholders.length === 0 && (
          <div className="col-span-3 text-center py-16 text-muted-foreground">
            <Handshake className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No stakeholders yet.</p>
          </div>
        )}
      </div>

      <StakeholderForm
        open={showForm}
        onOpenChange={setShowForm}
        editData={editItem}
        properties={properties}
        onSuccess={() => router.refresh()}
      />

      <ConfirmDialog
        open={!!deactivateId}
        onOpenChange={(o) => !o && setDeactivateId(null)}
        title="Deactivate Stakeholder"
        description="The stakeholder will be marked as inactive."
        confirmLabel="Deactivate"
        onConfirm={handleDeactivate}
        loading={acting}
      />
    </div>
  )
}
