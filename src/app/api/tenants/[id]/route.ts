import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { tenantSchema } from '@/lib/validations/tenant'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error, session } = await requireAuth()
  if (error) return error

  const user = (session!.user as any)

  const tenant = await prisma.tenant.findUnique({
    where: { id: params.id },
    include: {
      unit: { include: { property: true } },
      contracts: { orderBy: { createdAt: 'desc' } },
      payments: { orderBy: { dueDate: 'desc' } },
      occupants: true,
      maintenanceReqs: {
        include: { category: true },
        orderBy: { createdAt: 'desc' },
      },
      documents: { orderBy: { createdAt: 'desc' } },
    },
  })

  if (!tenant) return apiError('Tenant not found', 404)

  // Tenants can only see their own record
  if (user.role === 'TENANT' && tenant.userId !== user.id) {
    return apiError('Forbidden', 403)
  }

  return apiSuccess(tenant)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { error, session } = await requireAuth(['ADMIN', 'STAFF'])
  if (error) return error

  const body = await req.json()
  const parsed = tenantSchema.safeParse(body)
  if (!parsed.success) return apiError(parsed.error.errors[0]?.message ?? 'Validation error')

  const tenant = await prisma.tenant.update({ where: { id: params.id }, data: parsed.data })

  await logAudit({
    userId: (session!.user as any).id,
    action: 'UPDATE',
    entity: 'Tenant',
    entityId: tenant.id,
    details: `Updated tenant: ${tenant.name}`,
  })

  return apiSuccess(tenant)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error, session } = await requireAuth(['ADMIN'])
  if (error) return error

  const tenant = await prisma.tenant.update({
    where: { id: params.id },
    data: { isActive: false },
  })

  await logAudit({
    userId: (session!.user as any).id,
    action: 'DELETE',
    entity: 'Tenant',
    entityId: params.id,
    details: `Deactivated tenant: ${tenant.name}`,
  })

  return apiSuccess({ deactivated: true })
}
