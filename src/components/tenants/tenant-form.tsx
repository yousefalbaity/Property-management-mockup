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
import { tenantSchema, type TenantInput } from '@/lib/validations/tenant'
import toast from 'react-hot-toast'

interface Props {
  open: boolean
  onOpenChange: (o: boolean) => void
  editData?: any
  properties: { id: string; name: string }[]
  onSuccess: () => void
}

export function TenantForm({ open, onOpenChange, editData, properties, onSuccess }: Props) {
  const isEdit = !!editData
  const [units, setUnits] = useState<{ id: string; unitNumber: string }[]>([])
  const [selectedProperty, setSelectedProperty] = useState('')

  const { register, handleSubmit, setValue, reset, formState: { errors, isSubmitting } } = useForm<TenantInput>({
    resolver: zodResolver(tenantSchema),
  })

  useEffect(() => {
    if (editData) {
      Object.entries(editData).forEach(([k, v]) => setValue(k as any, v as any))
    } else {
      reset()
    }
  }, [editData, open])

  useEffect(() => {
    if (!selectedProperty) return
    fetch(`/api/units?propertyId=${selectedProperty}&status=VACANT`)
      .then((r) => r.json())
      .then((j) => setUnits(j.data ?? []))
  }, [selectedProperty])

  const onSubmit = async (data: TenantInput) => {
    const url = isEdit ? `/api/tenants/${editData.id}` : '/api/tenants'
    const method = isEdit ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    const json = await res.json()

    if (!res.ok) {
      toast.error(json.error ?? 'Failed to save tenant')
      return
    }

    if (!isEdit && json.data?.tempPassword) {
      toast.success(`Tenant created! Temporary password: ${json.data.tempPassword}`, { duration: 8000 })
    } else {
      toast.success(isEdit ? 'Tenant updated' : 'Tenant created')
    }

    onOpenChange(false)
    onSuccess()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Tenant' : 'Add New Tenant'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Input label="Full Name" {...register('name')} error={errors.name?.message} placeholder="Ahmed Al-Rashid" />
            </div>
            <Input label="National ID / Iqama" {...register('nationalId')} error={errors.nationalId?.message} placeholder="1234567890" />
            <Input label="Phone Number" {...register('phone')} error={errors.phone?.message} placeholder="+966 5x xxx xxxx" />
            <div className="sm:col-span-2">
              <Input label="Email (optional)" type="email" {...register('email')} error={errors.email?.message} placeholder="tenant@example.com" />
            </div>

            {!isEdit && (
              <>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Property</label>
                  <Select onValueChange={setSelectedProperty}>
                    <SelectTrigger><SelectValue placeholder="Select property" /></SelectTrigger>
                    <SelectContent>
                      {properties.map((p) => (
                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Unit</label>
                  <Select onValueChange={(v) => setValue('unitId', v)} disabled={!units.length}>
                    <SelectTrigger><SelectValue placeholder={units.length ? 'Select unit' : 'Select property first'} /></SelectTrigger>
                    <SelectContent>
                      {units.map((u) => (
                        <SelectItem key={u.id} value={u.id}>Unit {u.unitNumber}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            <div className="sm:col-span-2">
              <Input label="Emergency Contact" {...register('emergencyContact')} placeholder="Name / Phone" />
            </div>
            <div className="sm:col-span-2">
              <Textarea label="Notes" {...register('notes')} rows={2} />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" loading={isSubmitting}>{isEdit ? 'Save Changes' : 'Create Tenant'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
