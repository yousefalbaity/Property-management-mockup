import { z } from 'zod'

export const maintenanceRequestSchema = z.object({
  propertyId: z.string().cuid(),
  unitId: z.string().cuid().optional().nullable(),
  tenantId: z.string().cuid().optional().nullable(),
  categoryId: z.string().cuid(),
  title: z.string().min(3, 'Title is required').max(300),
  description: z.string().min(10, 'Description must be at least 10 characters').max(5000),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  status: z.enum(['NEW', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CLOSED']).optional(),
  estimatedCost: z.coerce.number().min(0).optional().nullable(),
  actualCost: z.coerce.number().min(0).optional().nullable(),
  vendorName: z.string().max(200).optional(),
  assignedToId: z.string().cuid().optional().nullable(),
  scheduledDate: z.coerce.date().optional().nullable(),
  notes: z.string().max(5000).optional(),
})

export const preventiveScheduleSchema = z.object({
  propertyId: z.string().cuid(),
  title: z.string().min(3).max(300),
  description: z.string().max(2000).optional(),
  frequency: z.enum(['MONTHLY', 'QUARTERLY', 'SEMI_ANNUALLY', 'ANNUALLY', 'CUSTOM']),
  customDays: z.coerce.number().int().positive().optional().nullable(),
  nextDueDate: z.coerce.date(),
  estimatedCost: z.coerce.number().min(0).optional().nullable(),
  vendorName: z.string().max(200).optional(),
})

export type MaintenanceRequestInput = z.infer<typeof maintenanceRequestSchema>
export type PreventiveScheduleInput = z.infer<typeof preventiveScheduleSchema>
