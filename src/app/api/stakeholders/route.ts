import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'

export async function GET() {
  const { error } = await requireAuth(['ADMIN'])
  if (error) return error

  const stakeholders = await prisma.stakeholder.findMany({
    where: { isActive: true },
    include: {
      shares: {
        include: { property: { select: { name: true } } },
      },
      _count: { select: { receipts: true } },
    },
    orderBy: { name: 'asc' },
  })

  return apiSuccess(stakeholders)
}

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth(['ADMIN'])
  if (error) return error

  const body = await req.json()
  const { name, email, phone, nationalId, bankName, bankAccount, ibanNumber, notes } = body

  if (!name?.trim()) return apiError('Name is required')

  const stakeholder = await prisma.stakeholder.create({
    data: { name: name.trim(), email, phone, nationalId, bankName, bankAccount, ibanNumber, notes },
  })

  await logAudit({
    userId: (session!.user as any).id,
    action: 'CREATE',
    entity: 'Stakeholder',
    entityId: stakeholder.id,
    details: `Created stakeholder: ${stakeholder.name}`,
  })

  return apiSuccess(stakeholder, 201)
}
