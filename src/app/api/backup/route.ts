import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { createDatabaseBackup, listBackups } from '@/lib/services/backup'

export async function GET() {
  const { error } = await requireAuth(['ADMIN'])
  if (error) return error

  const [dbBackups, dbRecords] = await Promise.all([
    listBackups(),
    prisma.backup.findMany({ orderBy: { createdAt: 'desc' }, take: 20 }),
  ])

  return apiSuccess({ fileBackups: dbBackups, records: dbRecords })
}

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth(['ADMIN'])
  if (error) return error

  const { type = 'manual' } = await req.json().catch(() => ({ type: 'manual' }))

  const backup = await prisma.backup.create({
    data: { filename: 'pending', path: '', type, status: 'IN_PROGRESS' },
  })

  const result = await createDatabaseBackup()

  const updated = await prisma.backup.update({
    where: { id: backup.id },
    data: {
      filename: result.filename ?? 'unknown',
      path: result.path ?? '',
      size: result.size ?? 0,
      status: result.success ? 'COMPLETED' : 'FAILED',
      error: result.error,
    },
  })

  await logAudit({
    userId: (session!.user as any).id,
    action: 'BACKUP_CREATED',
    entity: 'Backup',
    entityId: backup.id,
    details: result.success ? `Backup created: ${result.filename}` : `Backup failed: ${result.error}`,
  })

  return apiSuccess(updated, result.success ? 201 : 500)
}
