import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'

export async function GET() {
  const { error } = await requireAuth(['ADMIN'])
  if (error) return error

  const distributions = await prisma.profitDistribution.findMany({
    include: {
      property: { select: { name: true } },
      receipts: {
        include: { stakeholder: { select: { name: true } } },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return apiSuccess(distributions)
}

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth(['ADMIN'])
  if (error) return error

  const body = await req.json()
  const { periodStart, periodEnd, propertyId, frequency, notes } = body

  if (!periodStart || !periodEnd) return apiError('Period start and end are required')

  // Calculate totals
  const payments = await prisma.payment.aggregate({
    where: {
      status: 'PAID',
      paidDate: { gte: new Date(periodStart), lte: new Date(periodEnd) },
      ...(propertyId && { propertyId }),
    },
    _sum: { amount: true },
  })

  const maintenance = await prisma.maintenanceRequest.aggregate({
    where: {
      status: { in: ['COMPLETED', 'CLOSED'] },
      completedDate: { gte: new Date(periodStart), lte: new Date(periodEnd) },
      ...(propertyId && { propertyId }),
    },
    _sum: { actualCost: true },
  })

  const totalIncome = payments._sum.amount ?? 0
  const totalExpenses = maintenance._sum.actualCost ?? 0
  const netProfit = totalIncome - totalExpenses

  // Get stakeholder shares
  const stakeholders = await prisma.stakeholder.findMany({
    where: { isActive: true },
    include: {
      shares: {
        where: propertyId ? { propertyId } : undefined,
      },
    },
  })

  const distribution = await prisma.$transaction(async (tx) => {
    const dist = await tx.profitDistribution.create({
      data: {
        periodStart: new Date(periodStart),
        periodEnd: new Date(periodEnd),
        propertyId: propertyId || null,
        frequency,
        totalIncome,
        totalExpenses,
        netProfit,
        notes,
      },
    })

    for (const s of stakeholders) {
      const totalPct = s.shares.reduce((sum, sh) => sum + sh.percentage, 0)
      if (totalPct > 0) {
        await tx.distributionReceipt.create({
          data: {
            distributionId: dist.id,
            stakeholderId: s.id,
            sharePercentage: totalPct,
            shareAmount: (netProfit * totalPct) / 100,
          },
        })
      }
    }

    return dist
  })

  await logAudit({
    userId: (session!.user as any).id,
    action: 'CREATE',
    entity: 'ProfitDistribution',
    entityId: distribution.id,
    details: `Created distribution: ${periodStart} to ${periodEnd}, net profit: ${netProfit}`,
  })

  return apiSuccess(distribution, 201)
}
