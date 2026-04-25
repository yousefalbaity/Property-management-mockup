import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError } from '@/lib/utils/api'
import { sendSms, buildRentReminderMessage } from '@/lib/services/sms'
import { formatDate, formatCurrency } from '@/lib/utils'
import { format } from 'date-fns'

export async function POST(req: NextRequest) {
  const { error } = await requireAuth(['ADMIN', 'STAFF'])
  if (error) return error

  const { reminderId } = await req.json()
  if (!reminderId) return apiError('Reminder ID required')

  const reminder = await prisma.reminder.findUnique({
    where: { id: reminderId },
    include: {
      contract: {
        include: {
          tenant: true,
          unit: { include: { property: true } },
        },
      },
    },
  })

  if (!reminder) return apiError('Reminder not found', 404)

  const { tenant, unit } = reminder.contract
  const message = reminder.message ?? buildRentReminderMessage({
    tenantName: tenant.name,
    unitNumber: unit.unitNumber,
    propertyName: unit.property.name,
    amount: reminder.contract.rentAmount,
    dueDate: format(reminder.contract.endDate, 'dd MMM yyyy'),
  })

  const result = await sendSms({ to: tenant.phone, message })

  await prisma.reminderHistory.create({
    data: {
      reminderId,
      method: 'sms',
      recipient: tenant.phone,
      message,
      success: result.success,
      error: result.error,
    },
  })

  await prisma.reminder.update({
    where: { id: reminderId },
    data: { lastSentAt: new Date(), status: 'SENT' },
  })

  return apiSuccess({ sent: result.success, messageId: result.messageId })
}
