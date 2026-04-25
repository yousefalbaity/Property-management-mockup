import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { maintenanceRequestSchema } from '@/lib/validations/maintenance'

export async function GET(req: NextRequest) {
  const { error, session } = await requireAuth()
  if (error) return error

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') || undefined
  const priority = searchParams.get('priority') || undefined
  const propertyId = searchParams.get('propertyId') || undefined
  const user = (session!.user as any)

  const requests = await prisma.maintenanceRequest.findMany({
    where: {
      ...(status && { status: status as any }),
      ...(priority && { priority: priority as any }),
      ...(propertyId && { propertyId }),
      ...(user.role === 'TENANT' && {
        tenant: { userId: user.id },
      }),
    },
    include: {
      property: { select: { name: true } },
      unit: { select: { unitNumber: true } },
      tenant: { select: { name: true } },
      category: { select: { name: true, color: true } },
      createdBy: { select: { name: true } },
      assignedTo: { select: { name: true } },
      documents: { select: { id: true, name: true, path: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return apiSuccess(requests)
}

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth()
  if (error) return error

  const user = (session!.user as any)
  const body = await req.json()
  const parsed = maintenanceRequestSchema.safeParse(body)
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Validation error')
  }

  // Tenants can only create requests for their own unit
  if (user.role === 'TENANT') {
    const tenant = await prisma.tenant.findFirst({ where: { userId: user.id } })
    if (!tenant || (parsed.data.tenantId && parsed.data.tenantId !== tenant.id)) {
      return apiError('Forbidden', 403)
    }
    parsed.data.tenantId = tenant.id
  }

  const request = await prisma.maintenanceRequest.create({
    data: { ...parsed.data, createdById: user.id },
  })

  await logAudit({
    userId: user.id,
    action: 'CREATE',
    entity: 'MaintenanceRequest',
    entityId: request.id,
    details: `Created maintenance request: ${request.title}`,
  })

  return apiSuccess(request, 201)
}
