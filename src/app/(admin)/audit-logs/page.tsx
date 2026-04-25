import { prisma } from '@/lib/prisma'
import { AuditLogsClient } from '@/components/settings/audit-logs-client'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Audit Logs' }

export default async function AuditLogsPage() {
  const logs = await prisma.auditLog.findMany({
    take: 100,
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return <AuditLogsClient logs={logs as any} />
}
