import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { TenantsClient } from '@/components/tenants/tenants-client'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Tenants' }

export default async function TenantsPage() {
  const session = await auth()
  const userRole = (session?.user as any)?.role

  const [tenants, properties] = await Promise.all([
    prisma.tenant.findMany({
      include: {
        unit: { include: { property: { select: { name: true } } } },
        contracts: { where: { isActive: true }, select: { rentAmount: true, endDate: true, startDate: true }, take: 1 },
        _count: { select: { payments: true } },
      },
      orderBy: { name: 'asc' },
    }),
    prisma.property.findMany({ select: { id: true, name: true }, where: { status: 'ACTIVE' } }),
  ])

  return <TenantsClient tenants={tenants as any} properties={properties} userRole={userRole} />
}
