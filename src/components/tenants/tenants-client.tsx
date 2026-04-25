'use client'

import { useState } from 'react'
import { Plus, User, Phone, Home, Pencil, Eye, UserX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DataTable } from '@/components/shared/data-table'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { TenantForm } from './tenant-form'
import { formatDate, formatCurrency } from '@/lib/utils'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import type { Role } from '@/types'

interface Tenant {
  id: string
  name: string
  nationalId: string
  phone: string
  email?: string | null
  isActive: boolean
  unit?: { unitNumber: string; property: { name: string } } | null
  contracts: Array<{ rentAmount: number; endDate: Date; startDate: Date }>
  _count: { payments: number }
}

export function TenantsClient({
  tenants,
  properties,
  userRole,
}: {
  tenants: Tenant[]
  properties: { id: string; name: string }[]
  userRole: Role
}) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<Tenant | null>(null)
  const [deactivateId, setDeactivateId] = useState<string | null>(null)
  const [acting, setActing] = useState(false)

  const isAdmin = userRole === 'ADMIN'

  const handleDeactivate = async () => {
    if (!deactivateId) return
    setActing(true)
    try {
      const res = await fetch(`/api/tenants/${deactivateId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      toast.success('Tenant deactivated')
      router.refresh()
    } catch {
      toast.error('Failed to deactivate tenant')
    } finally {
      setActing(false)
      setDeactivateId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Tenants</h1>
          <p className="page-subtitle">{tenants.length} tenant{tenants.length !== 1 ? 's' : ''} registered</p>
        </div>
        <Button onClick={() => { setEditItem(null); setShowForm(true) }}>
          <Plus className="w-4 h-4" /> Add Tenant
        </Button>
      </div>

      <DataTable
        data={tenants}
        searchKeys={['name', 'nationalId', 'phone']}
        searchPlaceholder="Search by name, ID, or phone..."
        columns={[
          {
            key: 'name',
            header: 'Tenant',
            render: (t) => (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                  {t.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.nationalId}</p>
                </div>
              </div>
            ),
          },
          {
            key: 'phone',
            header: 'Contact',
            render: (t) => (
              <div>
                <p className="text-sm">{t.phone}</p>
                {t.email && <p className="text-xs text-muted-foreground truncate max-w-[160px]">{t.email}</p>}
              </div>
            ),
          },
          {
            key: 'unit',
            header: 'Unit',
            render: (t) =>
              t.unit ? (
                <div>
                  <p className="text-sm font-medium">Unit {t.unit.unitNumber}</p>
                  <p className="text-xs text-muted-foreground">{t.unit.property.name}</p>
                </div>
              ) : (
                <span className="text-muted-foreground text-sm">—</span>
              ),
          },
          {
            key: 'contracts',
            header: 'Rent',
            render: (t) =>
              t.contracts[0] ? (
                <div>
                  <p className="text-sm font-medium">{formatCurrency(t.contracts[0].rentAmount)}</p>
                  <p className="text-xs text-muted-foreground">Ends {formatDate(t.contracts[0].endDate)}</p>
                </div>
              ) : (
                <span className="text-muted-foreground text-sm">—</span>
              ),
          },
          {
            key: 'isActive',
            header: 'Status',
            render: (t) => (
              <Badge variant={t.isActive ? 'success' : 'secondary'}>
                {t.isActive ? 'Active' : 'Inactive'}
              </Badge>
            ),
          },
        ]}
        actions={(t) => (
          <div className="flex items-center justify-end gap-1">
            <Link href={`/tenants/${t.id}`}>
              <Button variant="ghost" size="icon-sm"><Eye className="w-3.5 h-3.5" /></Button>
            </Link>
            <Button variant="ghost" size="icon-sm" onClick={() => { setEditItem(t as any); setShowForm(true) }}>
              <Pencil className="w-3.5 h-3.5" />
            </Button>
            {isAdmin && t.isActive && (
              <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" onClick={() => setDeactivateId(t.id)}>
                <UserX className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        )}
        emptyMessage="No tenants found"
      />

      <TenantForm
        open={showForm}
        onOpenChange={setShowForm}
        editData={editItem}
        properties={properties}
        onSuccess={() => router.refresh()}
      />

      <ConfirmDialog
        open={!!deactivateId}
        onOpenChange={(o) => !o && setDeactivateId(null)}
        title="Deactivate Tenant"
        description="The tenant will be marked as inactive. Their records will be preserved."
        confirmLabel="Deactivate"
        onConfirm={handleDeactivate}
        loading={acting}
      />
    </div>
  )
}
