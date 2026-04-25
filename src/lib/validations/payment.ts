import { z } from 'zod'

export const paymentSchema = z.object({
  tenantId: z.string().cuid(),
  unitId: z.string().cuid(),
  propertyId: z.string().cuid(),
  contractId: z.string().cuid().optional().nullable(),
  amount: z.coerce.number().positive('Amount must be positive'),
  period: z.string().min(1, 'Period is required').max(100),
  dueDate: z.coerce.date(),
  paidDate: z.coerce.date().optional().nullable(),
  status: z.enum(['PENDING', 'PAID', 'OVERDUE', 'PARTIAL', 'CANCELLED']).default('PENDING'),
  paymentMethod: z.string().max(100).optional(),
  referenceNo: z.string().max(200).optional(),
  notes: z.string().max(2000).optional(),
})

export type PaymentInput = z.infer<typeof paymentSchema>
