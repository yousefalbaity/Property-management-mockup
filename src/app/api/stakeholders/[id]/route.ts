import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await requireAuth(['ADMIN'])
  if (error) return error

  const stakeholder = await prisma.stakeholder.findUnique({
    where: { id: params.id },
    include: {
      shares: { include: { property: true } },
      receipts: {
        include: { distribution: true },
        orderBy: { createdAt: 'desc' },
      },
      documents: true,
    },
  })

  if (!stakeholder) return apiError('Stakeholder not found', 404)
  return apiSuccess(stakeholder)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { error, session } = await requireAuth(['ADMIN'])
  if (error) return error

  const body = await req.json()
  const { shares, ...data } = body

  const stakeholder = await prisma.$transaction(async (tx) => {
    const s = await tx.stakeholder.update({ where: { id: params.id }, data })
    if (shares && Array.isArray(shares)) {
      await tx.stakeholderShare.deleteMany({ where: { stakeholderId: params.id } })
      for (const share of shares) {
        await tx.stakeholderShare.create({
          data: { stakeholderId: params.id, propertyId: share.propertyId, percentage: share.percentage },
        })
      }
    }
    return s
  })

  await logAudit({ userId: (session!.user as any).id, action: 'UPDATE', entity: 'Stakeholder', entityId: stakeholder.id })
  return apiSuccess(stakeholder)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error, session } = await requireAuth(['ADMIN'])
  if (error) return error

  await prisma.stakeholder.update({ where: { id: params.id }, data: { isActive: false } })
  await logAudit({ userId: (session!.user as any).id, action: 'DELETE', entity: 'Stakeholder', entityId: params.id })
  return apiSuccess({ deactivated: true })
}
