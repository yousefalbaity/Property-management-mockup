import { z } from 'zod'

export const propertySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(200),
  description: z.string().max(1000).optional(),
  address: z.string().min(5, 'Address is required').max(500),
  city: z.string().min(2).max(100),
  district: z.string().max(100).optional(),
  country: z.string().max(100).default('Saudi Arabia'),
  locationUrl: z.string().url('Invalid URL').optional().or(z.literal('')),
  status: z.enum(['ACTIVE', 'INACTIVE', 'UNDER_MAINTENANCE']).default('ACTIVE'),
  propertyType: z.string().max(100).default('Residential'),
  totalUnits: z.coerce.number().int().min(0).default(0),
  yearBuilt: z.coerce.number().int().min(1900).max(2100).optional().nullable(),
  notes: z.string().max(2000).optional(),
})

export const unitSchema = z.object({
  propertyId: z.string().cuid(),
  unitNumber: z.string().min(1).max(50),
  floor: z.coerce.number().int().optional().nullable(),
  area: z.coerce.number().positive().optional().nullable(),
  bedrooms: z.coerce.number().int().min(0).optional().nullable(),
  bathrooms: z.coerce.number().int().min(0).optional().nullable(),
  unitType: z.string().max(100).default('Apartment'),
  status: z.enum(['VACANT', 'OCCUPIED', 'UNDER_MAINTENANCE', 'RESERVED']).default('VACANT'),
  rentAmount: z.coerce.number().min(0).default(0),
  notes: z.string().max(2000).optional(),
})

export type PropertyInput = z.infer<typeof propertySchema>
export type UnitInput = z.infer<typeof unitSchema>
