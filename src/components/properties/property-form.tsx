'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { propertySchema, type PropertyInput } from '@/lib/validations/property'
import toast from 'react-hot-toast'

interface Props {
  open: boolean
  onOpenChange: (o: boolean) => void
  editData?: any
  onSuccess: () => void
}

export function PropertyForm({ open, onOpenChange, editData, onSuccess }: Props) {
  const isEdit = !!editData

  const { register, handleSubmit, setValue, watch, reset, formState: { errors, isSubmitting } } = useForm<PropertyInput>({
    resolver: zodResolver(propertySchema),
    defaultValues: { country: 'Saudi Arabia', status: 'ACTIVE', propertyType: 'Residential', totalUnits: 0 },
  })

  useEffect(() => {
    if (editData) {
      Object.entries(editData).forEach(([k, v]) => setValue(k as any, v as any))
    } else {
      reset({ country: 'Saudi Arabia', status: 'ACTIVE', propertyType: 'Residential', totalUnits: 0 })
    }
  }, [editData, open])

  const onSubmit = async (data: PropertyInput) => {
    const url = isEdit ? `/api/properties/${editData.id}` : '/api/properties'
    const method = isEdit ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    const json = await res.json()

    if (!res.ok) {
      toast.error(json.error ?? 'Failed to save property')
      return
    }

    toast.success(isEdit ? 'Property updated' : 'Property created')
    onOpenChange(false)
    onSuccess()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Property' : 'Add New Property'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Input label="Property Name" {...register('name')} error={errors.name?.message} placeholder="e.g. Al-Nakheel Residence" />
            </div>

            <div className="sm:col-span-2">
              <Input label="Address" {...register('address')} error={errors.address?.message} placeholder="Street address" />
            </div>

            <Input label="City" {...register('city')} error={errors.city?.message} placeholder="Riyadh" />
            <Input label="District" {...register('district')} placeholder="e.g. Al-Malaz" />

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Property Type</label>
              <Select defaultValue="Residential" onValueChange={(v) => setValue('propertyType', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['Residential', 'Commercial', 'Mixed', 'Villa', 'Apartment Building', 'Warehouse'].map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Status</label>
              <Select defaultValue="ACTIVE" onValueChange={(v) => setValue('status', v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                  <SelectItem value="UNDER_MAINTENANCE">Under Maintenance</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Input label="Year Built" type="number" {...register('yearBuilt')} placeholder="2020" />
            <Input label="Google Maps / Location URL" {...register('locationUrl')} error={errors.locationUrl?.message} placeholder="https://maps.google.com/..." />

            <div className="sm:col-span-2">
              <Textarea label="Description / Notes" {...register('description')} rows={3} placeholder="Additional details about this property..." />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" loading={isSubmitting}>{isEdit ? 'Save Changes' : 'Create Property'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
