import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { TenantMaintenanceClient } from '@/components/tenant-portal/tenant-maintenance-client'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Maintenance Requests' }

export default async function TenantMaintenancePage() {
  const session = await auth()
  const userId = (session?.user as any)?.id

  const tenant = await prisma.tenant.findFirst({
    where: { userId },
    include: { unit: { select: { id: true, unitNumber: true, property: { select: { id: true, name: true } } } } },
  })

  const [requests, categories] = await Promise.all([
    prisma.maintenanceRequest.findMany({
      where: tenant ? { tenantId: tenant.id } : { id: 'none' },
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.maintenanceCategory.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }),
  ])

  return <TenantMaintenanceClient tenant={tenant as any} requests={requests as any} categories={categories} />
}
