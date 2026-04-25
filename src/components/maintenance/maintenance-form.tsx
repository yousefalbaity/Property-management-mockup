'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { maintenanceRequestSchema, type MaintenanceRequestInput } from '@/lib/validations/maintenance'
import toast from 'react-hot-toast'

interface Props {
  open: boolean
  onOpenChange: (o: boolean) => void
  editData?: any
  categories: any[]
  properties: any[]
  staff: any[]
  onSuccess: () => void
}

export function MaintenanceForm({ open, onOpenChange, editData, categories, properties, staff, onSuccess }: Props) {
  const isEdit = !!editData
  const [units, setUnits] = useState<any[]>([])
  const [selectedProperty, setSelectedProperty] = useState('')

  const { register, handleSubmit, setValue, reset, formState: { errors, isSubmitting } } = useForm<MaintenanceRequestInput>({
    resolver: zodResolver(maintenanceRequestSchema),
    defaultValues: { priority: 'MEDIUM' },
  })

  useEffect(() => {
    if (editData) Object.entries(editData).forEach(([k, v]) => setValue(k as any, v as any))
    else reset({ priority: 'MEDIUM' })
  }, [editData, open])

  useEffect(() => {
    if (!selectedProperty) return
    fetch(`/api/units?propertyId=${selectedProperty}`)
      .then((r) => r.json())
      .then((j) => setUnits(j.data ?? []))
  }, [selectedProperty])

  const onSubmit = async (data: MaintenanceRequestInput) => {
    const url = isEdit ? `/api/maintenance/${editData.id}` : '/api/maintenance'
    const method = isEdit ? 'PUT' : 'POST'
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    const json = await res.json()
    if (!res.ok) { toast.error(json.error ?? 'Failed'); return }
    toast.success(isEdit ? 'Request updated' : 'Request created')
    onOpenChange(false)
    onSuccess()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Request' : 'New Maintenance Request'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Input label="Title" {...register('title')} error={errors.title?.message} placeholder="Brief description of the issue" />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Property</label>
              <Select defaultValue={editData?.propertyId} onValueChange={(v) => { setValue('propertyId', v); setSelectedProperty(v) }}>
                <SelectTrigger><SelectValue placeholder="Select property" /></SelectTrigger>
                <SelectContent>
                  {properties.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Unit (optional)</label>
              <Select defaultValue={editData?.unitId ?? ''} onValueChange={(v) => setValue('unitId', v)}>
                <SelectTrigger><SelectValue placeholder="Select unit" /></SelectTrigger>
                <SelectContent>
                  {units.map((u) => <SelectItem key={u.id} value={u.id}>Unit {u.unitNumber}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Category</label>
              <Select defaultValue={editData?.categoryId} onValueChange={(v) => setValue('categoryId', v)}>
                <SelectTrigger error={errors.categoryId?.message}><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Priority</label>
              <Select defaultValue={editData?.priority ?? 'MEDIUM'} onValueChange={(v) => setValue('priority', v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['LOW', 'MEDIUM', 'HIGH', 'URGENT'].map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {isEdit && (
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Status</label>
                <Select defaultValue={editData?.status ?? 'NEW'} onValueChange={(v) => setValue('status' as any, v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['NEW', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CLOSED'].map((s) => (
                      <SelectItem key={s} value={s}>{s.replace('_', ' ')}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Assigned To</label>
              <Select defaultValue={editData?.assignedToId ?? ''} onValueChange={(v) => setValue('assignedToId', v)}>
                <SelectTrigger><SelectValue placeholder="Unassigned" /></SelectTrigger>
                <SelectContent>
                  {staff.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <Input label="Estimated Cost (SAR)" type="number" step="0.01" {...register('estimatedCost')} />
            {isEdit && <Input label="Actual Cost (SAR)" type="number" step="0.01" {...register('actualCost')} />}
            <Input label="Vendor / Contractor" {...register('vendorName')} placeholder="Company or person name" />
            <Input label="Scheduled Date" type="date" {...register('scheduledDate')} />

            <div className="sm:col-span-2">
              <Textarea label="Description" {...register('description')} error={errors.description?.message} rows={3} placeholder="Detailed description of the issue..." />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" loading={isSubmitting}>{isEdit ? 'Save Changes' : 'Submit Request'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
