import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { hashPassword, generateTempPassword } from '@/lib/utils/crypto'

export async function GET() {
  const { error } = await requireAuth(['ADMIN'])
  if (error) return error

  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, username: true, role: true, isActive: true, lastLoginAt: true, createdAt: true },
    orderBy: { name: 'asc' },
  })

  return apiSuccess(users)
}

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth(['ADMIN'])
  if (error) return error

  const { name, email, username, role } = await req.json()
  if (!name || !email || !username) return apiError('Name, email and username are required')

  const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { username }] } })
  if (existing) return apiError('Email or username already exists')

  const tempPassword = generateTempPassword()
  const passwordHash = await hashPassword(tempPassword)

  const user = await prisma.user.create({
    data: { name, email, username: username.toLowerCase(), passwordHash, role: role ?? 'STAFF', mustChangePassword: true },
    select: { id: true, name: true, email: true, username: true, role: true },
  })

  await logAudit({
    userId: (session!.user as any).id,
    action: 'CREATE',
    entity: 'User',
    entityId: user.id,
    details: `Created user: ${user.name}. Temp password: ${tempPassword}`,
  })

  return apiSuccess({ ...user, tempPassword }, 201)
}
