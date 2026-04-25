import { prisma } from '@/lib/prisma'
import { BackupsClient } from '@/components/settings/backups-client'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Backups' }

export default async function BackupsPage() {
  const backups = await prisma.backup.findMany({ orderBy: { createdAt: 'desc' }, take: 30 })
  return <BackupsClient backups={backups as any} />
}
