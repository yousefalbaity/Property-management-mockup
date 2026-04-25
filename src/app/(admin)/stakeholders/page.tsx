import { prisma } from '@/lib/prisma'
import { StakeholdersClient } from '@/components/stakeholders/stakeholders-client'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Stakeholders' }

export default async function StakeholdersPage() {
  const [stakeholders, properties] = await Promise.all([
    prisma.stakeholder.findMany({
      where: { isActive: true },
      include: {
        shares: { include: { property: { select: { name: true } } } },
        _count: { select: { receipts: true } },
      },
      orderBy: { name: 'asc' },
    }),
    prisma.property.findMany({ where: { status: 'ACTIVE' }, select: { id: true, name: true } }),
  ])

  return <StakeholdersClient stakeholders={stakeholders as any} properties={properties} />
}
