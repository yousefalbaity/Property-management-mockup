import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { unitSchema } from '@/lib/validations/property'

export async function GET(req: NextRequest) {
  const { error } = await requireAuth()
  if (error) return error

  const { searchParams } = new URL(req.url)
  const propertyId = searchParams.get('propertyId') || undefined
  const status = searchParams.get('status') || undefined

  const units = await prisma.unit.findMany({
    where: {
      ...(propertyId && { propertyId }),
      ...(status && { status: status as any }),
    },
    include: {
      property: { select: { name: true } },
      tenants: {
        where: { isActive: true },
        select: { id: true, name: true, phone: true },
      },
      contracts: {
        where: { isActive: true },
        select: { rentAmount: true, endDate: true },
      },
    },
    orderBy: [{ property: { name: 'asc' } }, { unitNumber: 'asc' }],
  })

  return apiSuccess(units)
}

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth(['ADMIN', 'STAFF'])
  if (error) return error

  const body = await req.json()
  const parsed = unitSchema.safeParse(body)
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Validation error')
  }

  const existing = await prisma.unit.findUnique({
    where: { propertyId_unitNumber: { propertyId: parsed.data.propertyId, unitNumber: parsed.data.unitNumber } },
  })
  if (existing) return apiError('Unit number already exists in this property')

  const unit = await prisma.unit.create({ data: parsed.data })

  await logAudit({
    userId: (session!.user as any).id,
    action: 'CREATE',
    entity: 'Unit',
    entityId: unit.id,
    details: `Created unit ${unit.unitNumber}`,
  })

  return apiSuccess(unit, 201)
}
