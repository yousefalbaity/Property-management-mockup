import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { TenantPortalHome } from '@/components/tenant-portal/portal-home'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'My Home' }

export default async function TenantPortalPage() {
  const session = await auth()
  const userId = (session?.user as any)?.id

  const tenant = await prisma.tenant.findFirst({
    where: { userId },
    include: {
      unit: {
        include: {
          property: true,
          contracts: { where: { isActive: true }, take: 1 },
        },
      },
      contracts: { where: { isActive: true }, orderBy: { createdAt: 'desc' }, take: 1 },
      payments: { orderBy: { dueDate: 'desc' }, take: 12 },
      maintenanceReqs: {
        include: { category: true },
        orderBy: { createdAt: 'desc' },
        take: 5,
      },
    },
  })

  if (!tenant) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-center">
        <div>
          <p className="text-lg font-semibold">Account not linked</p>
          <p className="text-muted-foreground text-sm mt-1">Your account is not yet linked to a tenant profile. Please contact your property manager.</p>
        </div>
      </div>
    )
  }

  return <TenantPortalHome tenant={tenant as any} />
}
