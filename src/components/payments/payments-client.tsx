'use client'

import { useState } from 'react'
import { Plus, Download, Filter, Pencil, Trash2, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge, paymentStatusBadge } from '@/components/ui/badge'
import { DataTable } from '@/components/shared/data-table'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { PaymentForm } from './payment-form'
import { formatCurrency, formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import type { Role } from '@/types'

interface Payment {
  id: string
  amount: number
  period: string
  dueDate: Date
  paidDate?: Date | null
  status: string
  paymentMethod?: string | null
  tenant: { name: string; nationalId: string }
  unit: { unitNumber: string }
  property: { name: string }
}

export function PaymentsClient({
  payments, tenants, properties, userRole,
}: {
  payments: Payment[]
  tenants: any[]
  properties: any[]
  userRole: Role
}) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<Payment | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [filterStatus, setFilterStatus] = useState<string>('all')

  const isAdmin = userRole === 'ADMIN'

  const filteredPayments = filterStatus === 'all'
    ? payments
    : payments.filter((p) => p.status === filterStatus)

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/payments/${deleteId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      toast.success('Payment deleted')
      router.refresh()
    } catch {
      toast.error('Failed to delete')
    } finally {
      setDeleting(false)
      setDeleteId(null)
    }
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'payments', status: filterStatus !== 'all' ? filterStatus : undefined, format: 'excel' }),
      })
      if (!res.ok) throw new Error()
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `payments-${new Date().toISOString().split('T')[0]}.xlsx`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error('Export failed')
    } finally {
      setExporting(false)
    }
  }

  const totals = {
    collected: payments.filter((p) => p.status === 'PAID').reduce((s, p) => s + p.amount, 0),
    overdue: payments.filter((p) => p.status === 'OVERDUE').reduce((s, p) => s + p.amount, 0),
    pending: payments.filter((p) => p.status === 'PENDING').reduce((s, p) => s + p.amount, 0),
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Payments</h1>
          <p className="page-subtitle">{payments.length} payment records</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport} loading={exporting}>
            <Download className="w-4 h-4" /> Export
          </Button>
          <Button onClick={() => { setEditItem(null); setShowForm(true) }}>
            <Plus className="w-4 h-4" /> Add Payment
          </Button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Collected', value: totals.collected, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/20' },
          { label: 'Pending', value: totals.pending, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/20' },
          { label: 'Overdue', value: totals.overdue, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950/20' },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl p-4 ${s.bg}`}>
            <p className="text-xs font-medium text-muted-foreground">{s.label}</p>
            <p className={`text-xl font-bold mt-1 ${s.color}`}>{formatCurrency(s.value)}</p>
          </div>
        ))}
      </div>

      {/* Status filter */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'PAID', 'PENDING', 'OVERDUE', 'PARTIAL', 'CANCELLED'].map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${filterStatus === s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-accent'}`}
          >
            {s === 'all' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      <DataTable
        data={filteredPayments as any}
        searchKeys={['period']}
        searchPlaceholder="Search by period..."
        columns={[
          {
            key: 'tenant',
            header: 'Tenant',
            render: (p) => (
              <div>
                <p className="font-medium text-sm">{p.tenant.name}</p>
                <p className="text-xs text-muted-foreground">{p.tenant.nationalId}</p>
              </div>
            ),
          },
          {
            key: 'property',
            header: 'Property / Unit',
            render: (p) => (
              <div>
                <p className="text-sm">{p.property.name}</p>
                <p className="text-xs text-muted-foreground">Unit {p.unit.unitNumber}</p>
              </div>
            ),
          },
          { key: 'period', header: 'Period' },
          {
            key: 'amount',
            header: 'Amount',
            render: (p) => <span className="font-semibold">{formatCurrency(p.amount)}</span>,
          },
          {
            key: 'dueDate',
            header: 'Due Date',
            render: (p) => formatDate(p.dueDate),
          },
          {
            key: 'paidDate',
            header: 'Paid Date',
            render: (p) => p.paidDate ? formatDate(p.paidDate) : '—',
          },
          {
            key: 'status',
            header: 'Status',
            render: (p) => (
              <Badge variant={paymentStatusBadge(p.status)}>
                {p.status}
              </Badge>
            ),
          },
        ]}
        actions={(p) => (
          <div className="flex items-center justify-end gap-1">
            <Button variant="ghost" size="icon-sm" onClick={() => { setEditItem(p as any); setShowForm(true) }}>
              <Pencil className="w-3.5 h-3.5" />
            </Button>
            {isAdmin && (
              <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" onClick={() => setDeleteId(p.id)}>
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        )}
        emptyMessage="No payments found"
      />

      <PaymentForm
        open={showForm}
        onOpenChange={setShowForm}
        editData={editItem}
        tenants={tenants}
        properties={properties}
        onSuccess={() => router.refresh()}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete Payment"
        description="This will permanently delete this payment record."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
