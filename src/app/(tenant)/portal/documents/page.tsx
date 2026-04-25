import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { TenantDocumentsClient } from '@/components/tenant-portal/tenant-documents-client'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'My Documents' }

export default async function TenantDocumentsPage() {
  const session = await auth()
  const userId = (session?.user as any)?.id

  const tenant = await prisma.tenant.findFirst({
    where: { userId },
    select: { id: true, unitId: true, unit: { select: { id: true, property: { select: { id: true } } } } },
  })

  const documents = tenant
    ? await prisma.document.findMany({
        where: {
          OR: [
            { tenantId: tenant.id },
            { unitId: tenant.unitId ?? undefined },
            { contractId: { in: (await prisma.contract.findMany({ where: { tenantId: tenant.id }, select: { id: true } })).map((c) => c.id) } },
          ],
        },
        orderBy: { createdAt: 'desc' },
      })
    : []

  return <TenantDocumentsClient documents={documents as any} />
}
