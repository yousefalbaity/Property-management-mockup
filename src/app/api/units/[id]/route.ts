import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { unitSchema } from '@/lib/validations/property'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await requireAuth()
  if (error) return error

  const unit = await prisma.unit.findUnique({
    where: { id: params.id },
    include: {
      property: { select: { name: true, address: true } },
      tenants: { include: { contracts: { where: { isActive: true } } } },
      contracts: { orderBy: { createdAt: 'desc' } },
      payments: { orderBy: { dueDate: 'desc' }, take: 12 },
      maintenanceReqs: { orderBy: { createdAt: 'desc' }, take: 5 },
      documents: { orderBy: { createdAt: 'desc' } },
    },
  })

  if (!unit) return apiError('Unit not found', 404)
  return apiSuccess(unit)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { error, session } = await requireAuth(['ADMIN'])
  if (error) return error

  const body = await req.json()
  const parsed = unitSchema.safeParse(body)
  if (!parsed.success) return apiError(parsed.error.errors[0]?.message ?? 'Validation error')

  const unit = await prisma.unit.update({ where: { id: params.id }, data: parsed.data })

  await logAudit({ userId: (session!.user as any).id, action: 'UPDATE', entity: 'Unit', entityId: unit.id })
  return apiSuccess(unit)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error, session } = await requireAuth(['ADMIN'])
  if (error) return error

  await prisma.unit.delete({ where: { id: params.id } })
  await logAudit({ userId: (session!.user as any).id, action: 'DELETE', entity: 'Unit', entityId: params.id })
  return apiSuccess({ deleted: true })
}
