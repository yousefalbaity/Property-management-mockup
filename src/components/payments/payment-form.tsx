'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { paymentSchema, type PaymentInput } from '@/lib/validations/payment'
import toast from 'react-hot-toast'

interface Props {
  open: boolean
  onOpenChange: (o: boolean) => void
  editData?: any
  tenants: any[]
  properties: any[]
  onSuccess: () => void
}

export function PaymentForm({ open, onOpenChange, editData, tenants, properties, onSuccess }: Props) {
  const isEdit = !!editData
  const [units, setUnits] = useState<any[]>([])
  const [selectedProperty, setSelectedProperty] = useState('')
  const [selectedTenant, setSelectedTenant] = useState('')

  const { register, handleSubmit, setValue, reset, formState: { errors, isSubmitting } } = useForm<PaymentInput>({
    resolver: zodResolver(paymentSchema),
  })

  useEffect(() => {
    if (editData) Object.entries(editData).forEach(([k, v]) => setValue(k as any, v as any))
    else reset()
  }, [editData, open])

  useEffect(() => {
    if (!selectedProperty) return
    fetch(`/api/units?propertyId=${selectedProperty}`)
      .then((r) => r.json())
      .then((j) => setUnits(j.data ?? []))
  }, [selectedProperty])

  const onSubmit = async (data: PaymentInput) => {
    const url = isEdit ? `/api/payments/${editData.id}` : '/api/payments'
    const method = isEdit ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    const json = await res.json()
    if (!res.ok) { toast.error(json.error ?? 'Failed to save'); return }

    toast.success(isEdit ? 'Payment updated' : 'Payment recorded')
    onOpenChange(false)
    onSuccess()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Payment' : 'Record Payment'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Tenant</label>
              <Select onValueChange={(v) => { setValue('tenantId', v); setSelectedTenant(v) }}>
                <SelectTrigger error={errors.tenantId?.message}><SelectValue placeholder="Select tenant" /></SelectTrigger>
                <SelectContent>
                  {tenants.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Property</label>
              <Select onValueChange={(v) => { setValue('propertyId', v); setSelectedProperty(v) }}>
                <SelectTrigger><SelectValue placeholder="Select property" /></SelectTrigger>
                <SelectContent>
                  {properties.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Unit</label>
              <Select onValueChange={(v) => setValue('unitId', v)} disabled={!units.length}>
                <SelectTrigger><SelectValue placeholder={units.length ? 'Select unit' : 'Select property first'} /></SelectTrigger>
                <SelectContent>
                  {units.map((u) => <SelectItem key={u.id} value={u.id}>Unit {u.unitNumber}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <Input label="Period" {...register('period')} placeholder="e.g. January 2024" error={errors.period?.message} />
            <Input label="Amount (SAR)" type="number" step="0.01" {...register('amount')} error={errors.amount?.message} />
            <Input label="Due Date" type="date" {...register('dueDate')} error={errors.dueDate?.message} />
            <Input label="Paid Date" type="date" {...register('paidDate')} />

            <div className="space-y-1.5">
              <label className="text-sm font-medium">Status</label>
              <Select defaultValue="PENDING" onValueChange={(v) => setValue('status', v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['PENDING', 'PAID', 'OVERDUE', 'PARTIAL', 'CANCELLED'].map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Input label="Payment Method" {...register('paymentMethod')} placeholder="Bank transfer, cash..." />
            <Input label="Reference Number" {...register('referenceNo')} placeholder="Transfer ref..." />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" loading={isSubmitting}>{isEdit ? 'Save Changes' : 'Record Payment'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
