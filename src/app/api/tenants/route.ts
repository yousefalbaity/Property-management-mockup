import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { tenantSchema } from '@/lib/validations/tenant'
import { hashPassword, generateTempPassword } from '@/lib/utils/crypto'

export async function GET(req: NextRequest) {
  const { error } = await requireAuth()
  if (error) return error

  const { searchParams } = new URL(req.url)
  const isActive = searchParams.get('active')

  const tenants = await prisma.tenant.findMany({
    where: isActive !== null ? { isActive: isActive === 'true' } : undefined,
    include: {
      unit: {
        select: { unitNumber: true, property: { select: { name: true } } },
      },
      contracts: {
        where: { isActive: true },
        select: { rentAmount: true, endDate: true, paymentSchedule: true },
        take: 1,
      },
      _count: { select: { payments: true, maintenanceReqs: true } },
    },
    orderBy: { name: 'asc' },
  })

  return apiSuccess(tenants)
}

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth(['ADMIN', 'STAFF'])
  if (error) return error

  const body = await req.json()
  const parsed = tenantSchema.safeParse(body)
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Validation error')
  }

  const existing = await prisma.tenant.findUnique({ where: { nationalId: parsed.data.nationalId } })
  if (existing) return apiError('A tenant with this National ID already exists')

  const tempPassword = generateTempPassword()
  const passwordHash = await hashPassword(tempPassword)

  const username = parsed.data.nationalId.toLowerCase()
  const existingUser = await prisma.user.findUnique({ where: { username } })

  let userId: string | undefined

  if (!existingUser) {
    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email || `${username}@tenant.local`,
        username,
        passwordHash,
        role: 'TENANT',
        mustChangePassword: true,
      },
    })
    userId = user.id
  }

  const tenant = await prisma.tenant.create({
    data: {
      ...parsed.data,
      userId,
    },
  })

  if (parsed.data.unitId) {
    await prisma.unit.update({
      where: { id: parsed.data.unitId },
      data: { status: 'OCCUPIED' },
    })
  }

  await logAudit({
    userId: (session!.user as any).id,
    action: 'CREATE',
    entity: 'Tenant',
    entityId: tenant.id,
    details: `Created tenant: ${tenant.name}. Temp password: ${tempPassword}`,
  })

  return apiSuccess({ ...tenant, tempPassword }, 201)
}
