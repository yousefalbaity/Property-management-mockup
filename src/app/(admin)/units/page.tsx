import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { UnitsClient } from '@/components/units/units-client'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Units' }

export default async function UnitsPage() {
  const session = await auth()
  const userRole = (session?.user as any)?.role

  const [units, properties] = await Promise.all([
    prisma.unit.findMany({
      include: {
        property: { select: { name: true } },
        tenants: { where: { isActive: true }, select: { id: true, name: true } },
        contracts: { where: { isActive: true }, select: { rentAmount: true, endDate: true }, take: 1 },
      },
      orderBy: [{ property: { name: 'asc' } }, { unitNumber: 'asc' }],
    }),
    prisma.property.findMany({ where: { status: 'ACTIVE' }, select: { id: true, name: true } }),
  ])

  return <UnitsClient units={units as any} properties={properties} userRole={userRole} />
}
