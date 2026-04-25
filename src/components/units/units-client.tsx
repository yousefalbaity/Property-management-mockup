'use client'

import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge, unitStatusBadge } from '@/components/ui/badge'
import { DataTable } from '@/components/shared/data-table'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { UnitForm } from './unit-form'
import { formatCurrency } from '@/lib/utils'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import type { Role } from '@/types'

interface Unit {
  id: string
  unitNumber: string
  floor?: number | null
  area?: number | null
  bedrooms?: number | null
  unitType: string
  status: string
  rentAmount: number
  property: { name: string }
  tenants: Array<{ id: string; name: string }>
  contracts: Array<{ rentAmount: number; endDate: Date }>
}

export function UnitsClient({ units, properties, userRole }: { units: Unit[]; properties: any[]; userRole: Role }) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<Unit | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const isAdmin = userRole === 'ADMIN'

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/units/${deleteId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      toast.success('Unit deleted')
      router.refresh()
    } catch { toast.error('Failed to delete') }
    finally { setDeleting(false); setDeleteId(null) }
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Units</h1>
          <p className="page-subtitle">
            {units.filter((u) => u.status === 'OCCUPIED').length} occupied ·{' '}
            {units.filter((u) => u.status === 'VACANT').length} vacant · {units.length} total
          </p>
        </div>
        <Button onClick={() => { setEditItem(null); setShowForm(true) }}>
          <Plus className="w-4 h-4" /> Add Unit
        </Button>
      </div>

      <DataTable
        data={units as any}
        searchKeys={['unitNumber']}
        searchPlaceholder="Search by unit number..."
        columns={[
          {
            key: 'unitNumber',
            header: 'Unit',
            render: (u) => (
              <div>
                <p className="font-medium text-sm">Unit {u.unitNumber}</p>
                <p className="text-xs text-muted-foreground">{u.unitType}{u.floor ? ` · Floor ${u.floor}` : ''}</p>
              </div>
            ),
          },
          { key: 'property', header: 'Property', render: (u) => u.property.name },
          {
            key: 'bedrooms',
            header: 'Specs',
            render: (u) => (
              <span className="text-sm text-muted-foreground">
                {u.bedrooms ? `${u.bedrooms}BR` : '—'}{u.area ? ` · ${u.area}m²` : ''}
              </span>
            ),
          },
          {
            key: 'rentAmount',
            header: 'Rent',
            render: (u) => <span className="font-medium">{formatCurrency(u.rentAmount)}</span>,
          },
          {
            key: 'tenants',
            header: 'Tenant',
            render: (u) => u.tenants[0] ? <span className="text-sm">{u.tenants[0].name}</span> : <span className="text-muted-foreground text-sm">Vacant</span>,
          },
          {
            key: 'status',
            header: 'Status',
            render: (u) => <Badge variant={unitStatusBadge(u.status)}>{u.status.replace('_', ' ')}</Badge>,
          },
        ]}
        actions={(u) => (
          <div className="flex items-center justify-end gap-1">
            <Button variant="ghost" size="icon-sm" onClick={() => { setEditItem(u as any); setShowForm(true) }}>
              <Pencil className="w-3.5 h-3.5" />
            </Button>
            {isAdmin && (
              <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" onClick={() => setDeleteId(u.id)}>
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        )}
        emptyMessage="No units found"
      />

      <UnitForm
        open={showForm}
        onOpenChange={setShowForm}
        editData={editItem}
        properties={properties}
        onSuccess={() => router.refresh()}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete Unit"
        description="Delete this unit and all associated data?"
        confirmLabel="Delete"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
