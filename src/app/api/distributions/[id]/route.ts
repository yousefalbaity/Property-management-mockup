import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { generateStakeholderPdf } from '@/lib/services/pdf'
import { sendStakeholderReport } from '@/lib/services/email'
import { format } from 'date-fns'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await requireAuth(['ADMIN'])
  if (error) return error

  const dist = await prisma.profitDistribution.findUnique({
    where: { id: params.id },
    include: {
      property: true,
      receipts: { include: { stakeholder: true, documents: true } },
      documents: true,
    },
  })

  if (!dist) return apiError('Distribution not found', 404)
  return apiSuccess(dist)
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { error, session } = await requireAuth(['ADMIN'])
  if (error) return error

  const { action } = await req.json()

  if (action === 'release') {
    const dist = await prisma.profitDistribution.findUnique({
      where: { id: params.id },
      include: { receipts: { include: { stakeholder: true } }, property: true },
    })
    if (!dist) return apiError('Distribution not found', 404)
    if (dist.status === 'RELEASED') return apiError('Already released')

    await prisma.profitDistribution.update({
      where: { id: params.id },
      data: { status: 'RELEASED', releasedAt: new Date() },
    })

    const period = `${format(dist.periodStart, 'MMM yyyy')} — ${format(dist.periodEnd, 'MMM yyyy')}`

    // Generate and send PDF for each stakeholder who has an email
    for (const receipt of dist.receipts) {
      if (receipt.stakeholder.email) {
        const propertyDetails = dist.property
          ? [{ name: dist.property.name, income: dist.totalIncome, expenses: dist.totalExpenses }]
          : []

        const pdf = generateStakeholderPdf({
          period,
          stakeholderName: receipt.stakeholder.name,
          ownershipPercentage: receipt.sharePercentage,
          totalIncome: dist.totalIncome,
          totalExpenses: dist.totalExpenses,
          netProfit: dist.netProfit,
          shareAmount: receipt.shareAmount,
          propertyDetails,
        })

        await sendStakeholderReport(receipt.stakeholder.email, receipt.stakeholder.name, pdf, period)
      }
    }

    await logAudit({
      userId: (session!.user as any).id,
      action: 'DISTRIBUTION_RELEASED',
      entity: 'ProfitDistribution',
      entityId: dist.id,
      details: `Released distribution for ${period}`,
    })

    return apiSuccess({ released: true })
  }

  if (action === 'generate-pdf') {
    const { receiptId } = await req.json()
    const receipt = await prisma.distributionReceipt.findUnique({
      where: { id: receiptId },
      include: { stakeholder: true, distribution: { include: { property: true } } },
    })
    if (!receipt) return apiError('Receipt not found', 404)

    const period = `${format(receipt.distribution.periodStart, 'MMM yyyy')} — ${format(receipt.distribution.periodEnd, 'MMM yyyy')}`
    const propertyDetails = receipt.distribution.property
      ? [{ name: receipt.distribution.property.name, income: receipt.distribution.totalIncome, expenses: receipt.distribution.totalExpenses }]
      : []

    const pdf = generateStakeholderPdf({
      period,
      stakeholderName: receipt.stakeholder.name,
      ownershipPercentage: receipt.sharePercentage,
      totalIncome: receipt.distribution.totalIncome,
      totalExpenses: receipt.distribution.totalExpenses,
      netProfit: receipt.distribution.netProfit,
      shareAmount: receipt.shareAmount,
      propertyDetails,
    })

    await logAudit({ userId: (session!.user as any).id, action: 'REPORT_GENERATED', entity: 'DistributionReceipt', entityId: receiptId })

    return new Response(new Uint8Array(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="report-${receipt.stakeholder.name.replace(/\s/g, '_')}.pdf"`,
      },
    })
  }

  return apiError('Unknown action')
}
