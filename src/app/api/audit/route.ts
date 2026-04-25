import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess } from '@/lib/utils/api'

export async function GET(req: NextRequest) {
  const { error } = await requireAuth(['ADMIN'])
  if (error) return error

  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') ?? '1')
  const pageSize = 20

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      take: pageSize,
      skip: (page - 1) * pageSize,
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.auditLog.count(),
  ])

  return apiSuccess({ logs, total, page, pageSize, totalPages: Math.ceil(total / pageSize) })
}
