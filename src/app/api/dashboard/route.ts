import { requireAuth, apiSuccess } from '@/lib/utils/api'
import { generateDashboardInsights } from '@/lib/services/ai'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const { error } = await requireAuth()
  if (error) return error

  const insights = await generateDashboardInsights()

  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  const [totalProperties, totalUnits, occupiedUnits] = await Promise.all([
    prisma.property.count({ where: { status: 'ACTIVE' } }),
    prisma.unit.count(),
    prisma.unit.count({ where: { status: 'OCCUPIED' } }),
  ])

  return apiSuccess({ insights, stats: { totalProperties, totalUnits, occupiedUnits } })
}
