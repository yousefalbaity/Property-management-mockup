'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { unitSchema, type UnitInput } from '@/lib/validations/property'
import toast from 'react-hot-toast'

interface Props {
  open: boolean
  onOpenChange: (o: boolean) => void
  editData?: any
  properties: any[]
  onSuccess: () => void
}

export function UnitForm({ open, onOpenChange, editData, properties, onSuccess }: Props) {
  const isEdit = !!editData
  const { register, handleSubmit, setValue, reset, formState: { errors, isSubmitting } } = useForm<UnitInput>({
    resolver: zodResolver(unitSchema),
    defaultValues: { status: 'VACANT', rentAmount: 0, unitType: 'Apartment' },
  })

  useEffect(() => {
    if (editData) Object.entries(editData).forEach(([k, v]) => setValue(k as any, v as any))
    else reset({ status: 'VACANT', rentAmount: 0, unitType: 'Apartment' })
  }, [editData, open])

  const onSubmit = async (data: UnitInput) => {
    const url = isEdit ? `/api/units/${editData.id}` : '/api/units'
    const method = isEdit ? 'PUT' : 'POST'
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    const json = await res.json()
    if (!res.ok) { toast.error(json.error ?? 'Failed'); return }
    toast.success(isEdit ? 'Unit updated' : 'Unit created')
    onOpenChange(false)
    onSuccess()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Unit' : 'Add Unit'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Property</label>
              <Select defaultValue={editData?.propertyId} onValueChange={(v) => setValue('propertyId', v)}>
                <SelectTrigger><SelectValue placeholder="Select property" /></SelectTrigger>
                <SelectContent>
                  {properties.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Input label="Unit Number" {...register('unitNumber')} error={errors.unitNumber?.message} placeholder="101" />
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Type</label>
              <Select defaultValue="Apartment" onValueChange={(v) => setValue('unitType', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['Apartment', 'Studio', 'Villa', 'Office', 'Shop', 'Warehouse'].map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Status</label>
              <Select defaultValue="VACANT" onValueChange={(v) => setValue('status', v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['VACANT', 'OCCUPIED', 'UNDER_MAINTENANCE', 'RESERVED'].map((s) => (
                    <SelectItem key={s} value={s}>{s.replace('_', ' ')}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Input label="Floor" type="number" {...register('floor')} />
            <Input label="Area (m²)" type="number" step="0.1" {...register('area')} />
            <Input label="Bedrooms" type="number" {...register('bedrooms')} />
            <Input label="Bathrooms" type="number" {...register('bathrooms')} />
            <div className="col-span-2">
              <Input label="Monthly Rent (SAR)" type="number" step="0.01" {...register('rentAmount')} error={errors.rentAmount?.message} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" loading={isSubmitting}>{isEdit ? 'Save' : 'Create Unit'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
