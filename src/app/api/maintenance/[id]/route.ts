import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { maintenanceRequestSchema } from '@/lib/validations/maintenance'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await requireAuth()
  if (error) return error
  const req = await prisma.maintenanceRequest.findUnique({
    where: { id: params.id },
    include: {
      property: true, unit: true, tenant: true,
      category: true, createdBy: true, assignedTo: true,
      documents: true,
    },
  })
  if (!req) return apiError('Not found', 404)
  return apiSuccess(req)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { error, session } = await requireAuth(['ADMIN', 'STAFF'])
  if (error) return error

  const body = await req.json()
  const parsed = maintenanceRequestSchema.safeParse(body)
  if (!parsed.success) return apiError(parsed.error.errors[0]?.message ?? 'Validation error')

  const updated = await prisma.maintenanceRequest.update({
    where: { id: params.id },
    data: {
      ...parsed.data,
      completedDate: parsed.data.status === 'COMPLETED' ? new Date() : undefined,
    },
  })

  await logAudit({ userId: (session!.user as any).id, action: 'UPDATE', entity: 'MaintenanceRequest', entityId: updated.id })
  return apiSuccess(updated)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error, session } = await requireAuth(['ADMIN'])
  if (error) return error
  await prisma.maintenanceRequest.delete({ where: { id: params.id } })
  await logAudit({ userId: (session!.user as any).id, action: 'DELETE', entity: 'MaintenanceRequest', entityId: params.id })
  return apiSuccess({ deleted: true })
}
