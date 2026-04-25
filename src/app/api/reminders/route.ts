import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError } from '@/lib/utils/api'
import { sendSms, buildRentReminderMessage } from '@/lib/services/sms'
import { format } from 'date-fns'

export async function GET() {
  const { error } = await requireAuth(['ADMIN', 'STAFF'])
  if (error) return error

  const reminders = await prisma.reminder.findMany({
    include: {
      contract: {
        include: {
          tenant: { select: { name: true, phone: true } },
          unit: {
            select: {
              unitNumber: true,
              property: { select: { name: true } },
            },
          },
        },
      },
      history: { orderBy: { sentAt: 'desc' }, take: 3 },
    },
    orderBy: { createdAt: 'desc' },
  })

  return apiSuccess(reminders)
}

export async function POST(req: NextRequest) {
  const { error } = await requireAuth(['ADMIN', 'STAFF'])
  if (error) return error

  const body = await req.json()
  const { contractId, daysBeforeDue, reminderDate, isRepeating, repeatRule, message } = body

  if (!contractId) return apiError('Contract ID is required')

  const reminder = await prisma.reminder.create({
    data: { contractId, daysBeforeDue: daysBeforeDue ?? 3, reminderDate: reminderDate ? new Date(reminderDate) : null, isRepeating: isRepeating ?? false, repeatRule, message },
  })

  return apiSuccess(reminder, 201)
}
