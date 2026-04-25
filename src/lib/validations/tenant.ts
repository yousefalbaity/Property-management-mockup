import { z } from 'zod'

export const tenantSchema = z.object({
  name: z.string().min(2, 'Name is required').max(200),
  nationalId: z.string().min(7, 'National ID must be at least 7 characters').max(20),
  phone: z.string().min(9, 'Valid phone number required').max(20),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  emergencyContact: z.string().max(200).optional(),
  unitId: z.string().cuid().optional().nullable(),
  notes: z.string().max(2000).optional(),
})

export const contractSchema = z.object({
  tenantId: z.string().cuid(),
  unitId: z.string().cuid(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  rentAmount: z.coerce.number().positive('Rent amount must be positive'),
  paymentSchedule: z.string().default('Monthly'),
  depositAmount: z.coerce.number().min(0).default(0),
  ejarContractNo: z.string().max(100).optional(),
  notes: z.string().max(2000).optional(),
})

export const occupantSchema = z.object({
  tenantId: z.string().cuid(),
  name: z.string().min(2).max(200),
  relationship: z.string().min(2).max(100),
  nationalId: z.string().max(20).optional(),
  phone: z.string().max(20).optional(),
})

export type TenantInput = z.infer<typeof tenantSchema>
export type ContractInput = z.infer<typeof contractSchema>
export type OccupantInput = z.infer<typeof occupantSchema>
