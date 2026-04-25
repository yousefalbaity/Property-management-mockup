import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { paymentSchema } from '@/lib/validations/payment'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { error, session } = await requireAuth(['ADMIN', 'STAFF'])
  if (error) return error

  const body = await req.json()
  const parsed = paymentSchema.safeParse(body)
  if (!parsed.success) return apiError(parsed.error.errors[0]?.message ?? 'Validation error')

  const payment = await prisma.payment.update({ where: { id: params.id }, data: parsed.data })

  await logAudit({ userId: (session!.user as any).id, action: 'UPDATE', entity: 'Payment', entityId: payment.id })
  return apiSuccess(payment)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error, session } = await requireAuth(['ADMIN'])
  if (error) return error

  await prisma.payment.delete({ where: { id: params.id } })
  await logAudit({ userId: (session!.user as any).id, action: 'DELETE', entity: 'Payment', entityId: params.id })
  return apiSuccess({ deleted: true })
}
