import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { changePasswordSchema } from '@/lib/validations/auth'
import { hashPassword, comparePassword } from '@/lib/utils/crypto'

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth()
  if (error) return error

  const body = await req.json()
  const parsed = changePasswordSchema.safeParse(body)
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Validation error')
  }

  const userId = (session!.user as any).id
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) return apiError('User not found', 404)

  const valid = await comparePassword(parsed.data.currentPassword, user.passwordHash)
  if (!valid) return apiError('Current password is incorrect')

  const newHash = await hashPassword(parsed.data.newPassword)
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: newHash, mustChangePassword: false },
  })

  await logAudit({
    userId,
    action: 'PASSWORD_CHANGED',
    entity: 'User',
    entityId: userId,
  })

  return apiSuccess({ changed: true })
}
