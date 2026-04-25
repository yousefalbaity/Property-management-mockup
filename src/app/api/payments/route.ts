import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { paymentSchema } from '@/lib/validations/payment'

export async function GET(req: NextRequest) {
  const { error, session } = await requireAuth()
  if (error) return error

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') || undefined
  const tenantId = searchParams.get('tenantId') || undefined
  const propertyId = searchParams.get('propertyId') || undefined
  const user = (session!.user as any)

  const payments = await prisma.payment.findMany({
    where: {
      ...(status && { status: status as any }),
      ...(propertyId && { propertyId }),
      ...(tenantId && { tenantId }),
      ...(user.role === 'TENANT' && {
        tenant: { userId: user.id },
      }),
    },
    include: {
      tenant: { select: { name: true, nationalId: true } },
      unit: { select: { unitNumber: true } },
      property: { select: { name: true } },
      documents: { select: { id: true, name: true, path: true, mimeType: true } },
    },
    orderBy: { dueDate: 'desc' },
  })

  return apiSuccess(payments)
}

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth(['ADMIN', 'STAFF'])
  if (error) return error

  const body = await req.json()
  const parsed = paymentSchema.safeParse(body)
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Validation error')
  }

  const payment = await prisma.payment.create({ data: parsed.data })

  await logAudit({
    userId: (session!.user as any).id,
    action: 'PAYMENT_ADDED',
    entity: 'Payment',
    entityId: payment.id,
    details: `Payment of SAR ${payment.amount} for period ${payment.period}`,
  })

  return apiSuccess(payment, 201)
}
