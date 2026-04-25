import { prisma } from '@/lib/prisma'
import { ProfitDistributionClient } from '@/components/stakeholders/profit-distribution-client'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Profit Distribution' }

export default async function ProfitDistributionPage() {
  const [distributions, properties] = await Promise.all([
    prisma.profitDistribution.findMany({
      include: {
        property: { select: { name: true } },
        receipts: { include: { stakeholder: { select: { name: true, email: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.property.findMany({ where: { status: 'ACTIVE' }, select: { id: true, name: true } }),
  ])

  return <ProfitDistributionClient distributions={distributions as any} properties={properties} />
}
