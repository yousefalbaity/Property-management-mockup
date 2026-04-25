import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { preventiveScheduleSchema } from '@/lib/validations/maintenance'

export async function GET() {
  const { error } = await requireAuth(['ADMIN', 'STAFF'])
  if (error) return error

  const schedules = await prisma.preventiveMaintenanceSchedule.findMany({
    where: { isActive: true },
    include: {
      property: { select: { name: true } },
      workOrders: { orderBy: { scheduledDate: 'desc' }, take: 3 },
    },
    orderBy: { nextDueDate: 'asc' },
  })

  return apiSuccess(schedules)
}

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth(['ADMIN', 'STAFF'])
  if (error) return error

  const body = await req.json()
  const parsed = preventiveScheduleSchema.safeParse(body)
  if (!parsed.success) return apiError(parsed.error.errors[0]?.message ?? 'Validation error')

  const schedule = await prisma.preventiveMaintenanceSchedule.create({ data: parsed.data })

  // Create first work order
  await prisma.workOrder.create({
    data: {
      scheduleId: schedule.id,
      title: schedule.title,
      description: schedule.description ?? undefined,
      scheduledDate: schedule.nextDueDate,
      status: 'SCHEDULED',
    },
  })

  await logAudit({
    userId: (session!.user as any).id,
    action: 'CREATE',
    entity: 'PreventiveSchedule',
    entityId: schedule.id,
    details: `Created schedule: ${schedule.title}`,
  })

  return apiSuccess(schedule, 201)
}
