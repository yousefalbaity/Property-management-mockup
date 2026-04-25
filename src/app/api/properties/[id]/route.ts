import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { propertySchema } from '@/lib/validations/property'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await requireAuth()
  if (error) return error

  const property = await prisma.property.findUnique({
    where: { id: params.id },
    include: {
      units: {
        include: {
          tenants: { where: { isActive: true }, select: { id: true, name: true, phone: true } },
          contracts: { where: { isActive: true }, select: { rentAmount: true, endDate: true, paymentSchedule: true } },
        },
      },
      documents: { orderBy: { createdAt: 'desc' } },
      stakeholderShares: { include: { stakeholder: { select: { name: true } } } },
    },
  })

  if (!property) return apiError('Property not found', 404)
  return apiSuccess(property)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { error, session } = await requireAuth(['ADMIN'])
  if (error) return error

  const body = await req.json()
  const parsed = propertySchema.safeParse(body)
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Validation error')
  }

  const property = await prisma.property.update({
    where: { id: params.id },
    data: parsed.data,
  })

  await logAudit({
    userId: (session!.user as any).id,
    action: 'UPDATE',
    entity: 'Property',
    entityId: property.id,
    details: `Updated property: ${property.name}`,
  })

  return apiSuccess(property)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error, session } = await requireAuth(['ADMIN'])
  if (error) return error

  const property = await prisma.property.findUnique({ where: { id: params.id } })
  if (!property) return apiError('Property not found', 404)

  await prisma.property.delete({ where: { id: params.id } })

  await logAudit({
    userId: (session!.user as any).id,
    action: 'DELETE',
    entity: 'Property',
    entityId: params.id,
    details: `Deleted property: ${property.name}`,
  })

  return apiSuccess({ deleted: true })
}
