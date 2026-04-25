'use client'

import { useState } from 'react'
import { Plus, Building2, MapPin, Pencil, Trash2, Eye, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge, unitStatusBadge } from '@/components/ui/badge'
import { DataTable } from '@/components/shared/data-table'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { PropertyForm } from './property-form'
import { formatCurrency, formatPercent } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import type { Role } from '@/types'

interface Property {
  id: string
  name: string
  address: string
  city: string
  status: string
  propertyType: string
  totalUnits: number
  occupiedUnits: number
  vacantUnits: number
  monthlyRent: number
  locationUrl?: string | null
}

export function PropertiesClient({ properties, userRole }: { properties: Property[]; userRole: Role }) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState<Property | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const isAdmin = userRole === 'ADMIN'

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/properties/${deleteId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      toast.success('Property deleted')
      router.refresh()
    } catch {
      toast.error('Failed to delete property')
    } finally {
      setDeleting(false)
      setDeleteId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Properties</h1>
          <p className="page-subtitle">{properties.length} propert{properties.length === 1 ? 'y' : 'ies'} managed</p>
        </div>
        {isAdmin && (
          <Button onClick={() => { setEditItem(null); setShowForm(true) }}>
            <Plus className="w-4 h-4" /> Add Property
          </Button>
        )}
      </div>

      {/* Property cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {properties.map((p) => {
          const occupancyRate = p.totalUnits > 0 ? Math.round((p.occupiedUnits / p.totalUnits) * 100) : 0
          return (
            <div key={p.id} className="rounded-xl border bg-card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm truncate">{p.name}</h3>
                      <p className="text-xs text-muted-foreground truncate">{p.propertyType}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Link href={`/properties/${p.id}`}>
                    <Button variant="ghost" size="icon-sm"><Eye className="w-3.5 h-3.5" /></Button>
                  </Link>
                  {isAdmin && (
                    <>
                      <Button variant="ghost" size="icon-sm" onClick={() => { setEditItem(p); setShowForm(true) }}>
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" onClick={() => setDeleteId(p.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </>
                  )}
                </div>
              </div>

              <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="w-3 h-3 shrink-0" />
                <span className="truncate">{p.address}, {p.city}</span>
                {p.locationUrl && (
                  <a href={p.locationUrl} target="_blank" rel="noopener noreferrer" className="shrink-0">
                    <ExternalLink className="w-3 h-3 text-primary" />
                  </a>
                )}
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Occupancy</span>
                  <span className="font-medium">{occupancyRate}%</span>
                </div>
                <Progress value={occupancyRate} className="h-1.5" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{p.occupiedUnits} occupied · {p.vacantUnits} vacant</span>
                  <span>{p.totalUnits} total</span>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t flex justify-between items-center">
                <div>
                  <p className="text-xs text-muted-foreground">Monthly Revenue</p>
                  <p className="text-sm font-bold text-primary">{formatCurrency(p.monthlyRent)}</p>
                </div>
                <Badge variant={p.status === 'ACTIVE' ? 'success' : 'warning'} className="capitalize text-xs">
                  {p.status.replace('_', ' ').toLowerCase()}
                </Badge>
              </div>
            </div>
          )
        })}

        {properties.length === 0 && (
          <div className="col-span-3 text-center py-16 text-muted-foreground">
            <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No properties yet. Add your first property to get started.</p>
          </div>
        )}
      </div>

      <PropertyForm
        open={showForm}
        onOpenChange={setShowForm}
        editData={editItem}
        onSuccess={() => router.refresh()}
      />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Delete Property"
        description="This will permanently delete the property and all associated data. This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
