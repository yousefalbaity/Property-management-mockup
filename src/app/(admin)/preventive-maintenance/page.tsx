import { prisma } from '@/lib/prisma'
import { PreventiveClient } from '@/components/maintenance/preventive-client'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Preventive Maintenance' }

export default async function PreventiveMaintenancePage() {
  const [schedules, properties] = await Promise.all([
    prisma.preventiveMaintenanceSchedule.findMany({
      where: { isActive: true },
      include: {
        property: { select: { name: true } },
        workOrders: {
          orderBy: { scheduledDate: 'desc' },
          take: 3,
        },
      },
      orderBy: { nextDueDate: 'asc' },
    }),
    prisma.property.findMany({ where: { status: 'ACTIVE' }, select: { id: true, name: true } }),
  ])

  // AI predictions: flag schedules overdue or due soon
  const now = new Date()
  const enriched = schedules.map((s) => ({
    ...s,
    isOverdue: s.nextDueDate < now,
    daysUntilDue: Math.ceil((s.nextDueDate.getTime() - now.getTime()) / 86_400_000),
  }))

  return <PreventiveClient schedules={enriched as any} properties={properties} />
}
