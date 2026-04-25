import { prisma } from '@/lib/prisma'
import { RemindersClient } from '@/components/reminders/reminders-client'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Rent Reminders' }

export default async function RemindersPage() {
  const [reminders, contracts] = await Promise.all([
    prisma.reminder.findMany({
      include: {
        contract: {
          include: {
            tenant: { select: { name: true, phone: true } },
            unit: { include: { property: { select: { name: true } } } },
          },
        },
        history: { orderBy: { sentAt: 'desc' }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.contract.findMany({
      where: { isActive: true },
      include: {
        tenant: { select: { name: true } },
        unit: { include: { property: { select: { name: true } } } },
      },
    }),
  ])

  return <RemindersClient reminders={reminders as any} contracts={contracts as any} />
}
