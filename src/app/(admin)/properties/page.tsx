import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { PropertiesClient } from '@/components/properties/properties-client'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Properties' }

export default async function PropertiesPage() {
  const session = await auth()
  const userRole = (session?.user as any)?.role

  const properties = await prisma.property.findMany({
    include: {
      _count: { select: { units: true } },
      units: { select: { status: true, rentAmount: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  const data = properties.map((p) => ({
    ...p,
    totalUnits: p._count.units,
    occupiedUnits: p.units.filter((u) => u.status === 'OCCUPIED').length,
    vacantUnits: p.units.filter((u) => u.status === 'VACANT').length,
    monthlyRent: p.units.filter((u) => u.status === 'OCCUPIED').reduce((s, u) => s + u.rentAmount, 0),
  }))

  return <PropertiesClient properties={data} userRole={userRole} />
}
