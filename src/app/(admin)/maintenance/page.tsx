import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { MaintenanceClient } from '@/components/maintenance/maintenance-client'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Maintenance' }

export default async function MaintenancePage() {
  const session = await auth()
  const userRole = (session?.user as any)?.role
  const userId = (session?.user as any)?.id

  const [requests, categories, properties, staff] = await Promise.all([
    prisma.maintenanceRequest.findMany({
      include: {
        property: { select: { name: true } },
        unit: { select: { unitNumber: true } },
        tenant: { select: { name: true } },
        category: { select: { name: true, color: true } },
        createdBy: { select: { name: true } },
        assignedTo: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.maintenanceCategory.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }),
    prisma.property.findMany({ where: { status: 'ACTIVE' }, select: { id: true, name: true } }),
    prisma.user.findMany({
      where: { isActive: true, role: { in: ['ADMIN', 'STAFF'] } },
      select: { id: true, name: true },
    }),
  ])

  return (
    <MaintenanceClient
      requests={requests as any}
      categories={categories}
      properties={properties}
      staff={staff}
      userRole={userRole}
      currentUserId={userId}
    />
  )
}
