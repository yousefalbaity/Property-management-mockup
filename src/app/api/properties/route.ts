import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { propertySchema } from '@/lib/validations/property'

export async function GET(req: NextRequest) {
  const { error, session } = await requireAuth()
  if (error) return error

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') || undefined

  const properties = await prisma.property.findMany({
    where: status ? { status: status as any } : undefined,
    include: {
      _count: { select: { units: true, maintenanceReqs: true } },
      units: { select: { status: true, rentAmount: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  const data = properties.map((p) => ({
    ...p,
    totalUnits: p._count.units,
    occupiedUnits: p.units.filter((u) => u.status === 'OCCUPIED').length,
    vacantUnits: p.units.filter((u) => u.status === 'VACANT').length,
    monthlyRent: p.units.reduce((s, u) => s + (u.status === 'OCCUPIED' ? u.rentAmount : 0), 0),
    openMaintenance: p._count.maintenanceReqs,
  }))

  return apiSuccess(data)
}

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth(['ADMIN', 'STAFF'])
  if (error) return error

  const body = await req.json()
  const parsed = propertySchema.safeParse(body)
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Validation error')
  }

  const property = await prisma.property.create({ data: parsed.data })

  await logAudit({
    userId: (session!.user as any).id,
    action: 'CREATE',
    entity: 'Property',
    entityId: property.id,
    details: `Created property: ${property.name}`,
  })

  return apiSuccess(property, 201)
}
