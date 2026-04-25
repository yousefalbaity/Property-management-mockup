import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'
import type { Role } from '@/types'

export async function getAuthSession() {
  return auth()
}

export async function requireAuth(allowedRoles?: Role[]) {
  const session = await auth()
  if (!session?.user) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }), session: null }
  }

  const role = (session.user as any).role as Role
  if (allowedRoles && !allowedRoles.includes(role)) {
    return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }), session: null }
  }

  return { error: null, session }
}

export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status })
}

export function apiError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

export function paginate(page: number, pageSize: number) {
  const take = Math.min(pageSize, 100)
  const skip = (page - 1) * take
  return { take, skip }
}

export async function logAudit({
  userId,
  action,
  entity,
  entityId,
  details,
  ipAddress,
}: {
  userId?: string
  action: any
  entity: string
  entityId?: string
  details?: string
  ipAddress?: string
}) {
  try {
    await prisma.auditLog.create({
      data: { userId, action, entity, entityId, details, ipAddress },
    })
  } catch {
    // Audit logging should never break the main flow
  }
}
