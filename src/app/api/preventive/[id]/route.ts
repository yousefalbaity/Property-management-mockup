import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { preventiveScheduleSchema } from '@/lib/validations/maintenance'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { error, session } = await requireAuth(['ADMIN', 'STAFF'])
  if (error) return error

  const body = await req.json()
  const parsed = preventiveScheduleSchema.safeParse(body)
  if (!parsed.success) return apiError(parsed.error.errors[0]?.message ?? 'Validation error')

  const schedule = await prisma.preventiveMaintenanceSchedule.update({
    where: { id: params.id },
    data: parsed.data,
  })

  await logAudit({ userId: (session!.user as any).id, action: 'UPDATE', entity: 'PreventiveSchedule', entityId: schedule.id })
  return apiSuccess(schedule)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error, session } = await requireAuth(['ADMIN'])
  if (error) return error

  await prisma.preventiveMaintenanceSchedule.update({
    where: { id: params.id },
    data: { isActive: false },
  })

  await logAudit({ userId: (session!.user as any).id, action: 'DELETE', entity: 'PreventiveSchedule', entityId: params.id })
  return apiSuccess({ deleted: true })
}
