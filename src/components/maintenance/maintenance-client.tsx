'use client'

import { useState } from 'react'
import { Plus, Wrench, Pencil, Trash2, Eye, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge, maintenanceStatusBadge, priorityBadge } from '@/components/ui/badge'
import { DataTable } from '@/components/shared/data-table'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { MaintenanceForm } from './maintenance-form'
import { formatDate, formatCurrency } from '@/lib/utils'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import type { Role } from '@/types'

interface Request {
  id: string
  title: string
  description: string
  priority: string
  status: string
  estimatedCost?: number | null
  actualCost?: number | null
  vendorName?: string | null
  createdAt: Date
  completedDate?: Date | null
  property: { name: string }
  unit?: { unitNumber: string } | null
  tenant?: { name: string } | null
  category: { name: string; color: string }
  createdBy: { name: string }
  assignedTo?: { name: string } | null
}

export function MaintenanceClient({ requests, categories, properties, staff, userRole, currentUserId }: {
  requests: Request[]
  categories: any[]
  properties: any[]
  staff: any[]
  userRole: Role
  currentUserId: string
}) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<Request | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')

  const isAdmin = userRole === 'ADMIN'

  const filtered = requests.filter((r) => {
    if (filterStatus !== 'all' && r.status !== filterStatus) return false
    if (filterPriority !== 'all' && r.priority !== filterPriority) return false
    return true
  })

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/maintenance/${deleteId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      toast.success('Request deleted')
      router.refresh()
    } catch {
      toast.error('Failed to delete')
    } finally {
      setDeleting(false)
      setDeleteId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Maintenance Requests</h1>
          <p className="page-subtitle">{requests.length} total requests</p>
        </div>
        <Button onClick={() => { setEditItem(null); setShowForm(true) }}>
          <Plus className="w-4 h-4" /> New Request
        </Button>
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {['NEW', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CLOSED'].map((s) => {
          const count = requests.filter((r) => r.status === s).length
          return (
            <div
              key={s}
              className={`rounded-xl p-3 border cursor-pointer transition-all ${filterStatus === s ? 'border-primary bg-primary/5' : 'bg-card hover:border-primary/50'}`}
              onClick={() => setFilterStatus(filterStatus === s ? 'all' : s)}
            >
              <p className="text-xs text-muted-foreground">{s.replace('_', ' ')}</p>
              <p className="text-xl font-bold mt-1">{count}</p>
            </div>
          )
        })}
      </div>

      {/* Priority filter */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'URGENT', 'HIGH', 'MEDIUM', 'LOW'].map((p) => (
          <button key={p} onClick={() => setFilterPriority(p)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${filterPriority === p ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-accent'}`}>
            {p === 'all' ? 'All priorities' : p}
          </button>
        ))}
      </div>

      <DataTable
        data={filtered as any}
        searchKeys={['title', 'description']}
        searchPlaceholder="Search requests..."
        columns={[
          {
            key: 'title',
            header: 'Request',
            render: (r) => (
              <div>
                <p className="font-medium text-sm">{r.title}</p>
                <p className="text-xs text-muted-foreground truncate max-w-[200px]">{r.description}</p>
              </div>
            ),
          },
          {
            key: 'property',
            header: 'Location',
            render: (r) => (
              <div>
                <p className="text-sm">{r.property.name}</p>
                {r.unit && <p className="text-xs text-muted-foreground">Unit {r.unit.unitNumber}</p>}
              </div>
            ),
          },
          {
            key: 'category',
            header: 'Category',
            render: (r) => (
              <span className="inline-flex items-center gap-1.5 text-xs">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: r.category.color }} />
                {r.category.name}
              </span>
            ),
          },
          {
            key: 'priority',
            header: 'Priority',
            render: (r) => <Badge variant={priorityBadge(r.priority)}>{r.priority}</Badge>,
          },
          {
            key: 'status',
            header: 'Status',
            render: (r) => <Badge variant={maintenanceStatusBadge(r.status)}>{r.status.replace('_', ' ')}</Badge>,
          },
          {
            key: 'actualCost',
            header: 'Cost',
            render: (r) => r.actualCost ? formatCurrency(r.actualCost) : r.estimatedCost ? `~${formatCurrency(r.estimatedCost)}` : '—',
          },
          { key: 'createdAt', header: 'Created', render: (r) => formatDate(r.createdAt) },
        ]}
        actions={(r) => (
          <div className="flex items-center justify-end gap-1">
            <Button variant="ghost" size="icon-sm" onClick={() => { setEditItem(r as any); setShowForm(true) }}>
              <Pencil className="w-3.5 h-3.5" />
            </Button>
            {isAdmin && (
              <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" onClick={() => setDeleteId(r.id)}>
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        )}
        emptyMessage="No maintenance requests"
      />

      <MaintenanceForm
        open={showForm}
        onOpenChange={setShowForm}
        editData={editItem}
        categories={categories}
        properties={properties}
        staff={staff}
        onSuccess={() => router.refresh()}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete Request"
        description="This will permanently delete this maintenance request."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
