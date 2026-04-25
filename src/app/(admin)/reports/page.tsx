import { prisma } from '@/lib/prisma'
import { ReportsClient } from '@/components/reports/reports-client'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Reports' }

export default async function ReportsPage() {
  const [properties, tenants] = await Promise.all([
    prisma.property.findMany({ where: { status: 'ACTIVE' }, select: { id: true, name: true } }),
    prisma.tenant.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: 'asc' } }),
  ])

  return <ReportsClient properties={properties} tenants={tenants} />
}
