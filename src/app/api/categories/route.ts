import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError } from '@/lib/utils/api'

export async function GET() {
  const { error } = await requireAuth()
  if (error) return error
  const categories = await prisma.maintenanceCategory.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  })
  return apiSuccess(categories)
}

export async function POST(req: NextRequest) {
  const { error } = await requireAuth(['ADMIN'])
  if (error) return error

  const { name, description, color } = await req.json()
  if (!name?.trim()) return apiError('Name is required')

  const existing = await prisma.maintenanceCategory.findUnique({ where: { name } })
  if (existing) return apiError('Category already exists')

  const category = await prisma.maintenanceCategory.create({
    data: { name: name.trim(), description, color: color ?? '#be7d47' },
  })
  return apiSuccess(category, 201)
}
