import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { PaymentsClient } from '@/components/payments/payments-client'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Payments' }

export default async function PaymentsPage() {
  const session = await auth()
  const userRole = (session?.user as any)?.role

  const [payments, tenants, properties] = await Promise.all([
    prisma.payment.findMany({
      include: {
        tenant: { select: { name: true, nationalId: true } },
        unit: { select: { unitNumber: true } },
        property: { select: { name: true } },
        documents: { select: { id: true, name: true, path: true } },
      },
      orderBy: { dueDate: 'desc' },
      take: 200,
    }),
    prisma.tenant.findMany({ where: { isActive: true }, select: { id: true, name: true, nationalId: true }, orderBy: { name: 'asc' } }),
    prisma.property.findMany({ where: { status: 'ACTIVE' }, select: { id: true, name: true } }),
  ])

  return <PaymentsClient payments={payments as any} tenants={tenants} properties={properties} userRole={userRole} />
}
