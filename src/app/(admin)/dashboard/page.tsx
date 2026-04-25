import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { formatCurrency, formatPercent } from '@/lib/utils'
import { generateDashboardInsights } from '@/lib/services/ai'
import { DashboardStats } from '@/components/dashboard/dashboard-stats'
import { OccupancyChart } from '@/components/dashboard/occupancy-chart'
import { PaymentTrendChart } from '@/components/dashboard/payment-trend-chart'
import { AiInsightCards } from '@/components/dashboard/ai-insight-cards'
import { RecentActivity } from '@/components/dashboard/recent-activity'
import { QuickActions } from '@/components/dashboard/quick-actions'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Dashboard' }

async function getDashboardData() {
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  const [
    totalProperties,
    totalUnits,
    occupiedUnits,
    vacantUnits,
    collectedThisMonth,
    overdueTotal,
    expectedThisMonth,
    maintenanceCostTotal,
    openMaintenance,
    recentPayments,
    recentMaintenance,
    monthlyPaymentTrend,
    propertyOccupancy,
    insights,
  ] = await Promise.all([
    prisma.property.count({ where: { status: 'ACTIVE' } }),
    prisma.unit.count(),
    prisma.unit.count({ where: { status: 'OCCUPIED' } }),
    prisma.unit.count({ where: { status: 'VACANT' } }),
    prisma.payment.aggregate({
      where: { status: 'PAID', paidDate: { gte: startOfMonth, lte: endOfMonth } },
      _sum: { amount: true },
    }),
    prisma.payment.aggregate({
      where: { status: 'OVERDUE' },
      _sum: { amount: true },
    }),
    prisma.payment.aggregate({
      where: { dueDate: { gte: startOfMonth, lte: endOfMonth }, status: { not: 'CANCELLED' } },
      _sum: { amount: true },
    }),
    prisma.maintenanceRequest.aggregate({
      where: { actualCost: { not: null } },
      _sum: { actualCost: true },
      _avg: { actualCost: true },
    }),
    prisma.maintenanceRequest.count({
      where: { status: { in: ['NEW', 'ASSIGNED', 'IN_PROGRESS'] } },
    }),
    prisma.payment.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        tenant: { select: { name: true } },
        unit: { select: { unitNumber: true } },
        property: { select: { name: true } },
      },
    }),
    prisma.maintenanceRequest.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        property: { select: { name: true } },
        category: { select: { name: true } },
      },
    }),
    // Monthly payment trend (last 6 months)
    prisma.$queryRaw<Array<{ month: string; collected: number; expected: number }>>`
      SELECT
        strftime('%Y-%m', dueDate) as month,
        COALESCE(SUM(CASE WHEN status = 'PAID' THEN amount ELSE 0 END), 0) as collected,
        COALESCE(SUM(CASE WHEN status != 'CANCELLED' THEN amount ELSE 0 END), 0) as expected
      FROM Payment
      WHERE dueDate >= date('now', '-6 months')
      GROUP BY strftime('%Y-%m', dueDate)
      ORDER BY month ASC
    `,
    // Property occupancy
    prisma.property.findMany({
      select: {
        name: true,
        _count: { select: { units: true } },
        units: { select: { status: true } },
      },
      where: { status: 'ACTIVE' },
      take: 8,
    }),
    generateDashboardInsights(),
  ])

  const occupancyRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0

  return {
    stats: {
      totalProperties,
      totalUnits,
      occupiedUnits,
      vacantUnits,
      occupancyRate,
      totalRentCollected: collectedThisMonth._sum.amount ?? 0,
      overdueRent: overdueTotal._sum.amount ?? 0,
      expectedRentThisMonth: expectedThisMonth._sum.amount ?? 0,
      maintenanceCostTotal: maintenanceCostTotal._sum.actualCost ?? 0,
      avgMaintenanceCost: maintenanceCostTotal._avg.actualCost ?? 0,
      openMaintenanceRequests: openMaintenance,
      pendingPayments: 0,
    },
    recentPayments,
    recentMaintenance,
    monthlyPaymentTrend,
    propertyOccupancy: propertyOccupancy.map((p) => ({
      name: p.name,
      total: p._count.units,
      occupied: p.units.filter((u) => u.status === 'OCCUPIED').length,
    })),
    insights,
  }
}

export default async function DashboardPage() {
  const session = await auth()
  const data = await getDashboardData()
  const userName = (session?.user as any)?.name ?? 'User'

  const hourOfDay = new Date().getHours()
  const greeting = hourOfDay < 12 ? 'Good morning' : hourOfDay < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">{greeting}, {userName.split(' ')[0]}</h1>
          <p className="page-subtitle">
            Here is what is happening with your properties today.
          </p>
        </div>
        <QuickActions />
      </div>

      <DashboardStats stats={data.stats} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <PaymentTrendChart data={data.monthlyPaymentTrend as any} />
        </div>
        <div>
          <OccupancyChart data={data.propertyOccupancy} />
        </div>
      </div>

      {data.insights.length > 0 && (
        <AiInsightCards insights={data.insights} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivity
          title="Recent Payments"
          items={data.recentPayments.map((p) => ({
            id: p.id,
            title: p.tenant.name,
            subtitle: `${p.property.name} — Unit ${p.unit.unitNumber}`,
            meta: formatCurrency(p.amount),
            status: p.status,
            date: p.createdAt,
          }))}
          href="/payments"
        />
        <RecentActivity
          title="Recent Maintenance"
          items={data.recentMaintenance.map((m) => ({
            id: m.id,
            title: m.title,
            subtitle: `${m.property.name} — ${m.category.name}`,
            meta: m.priority,
            status: m.status,
            date: m.createdAt,
          }))}
          href="/maintenance"
        />
      </div>
    </div>
  )
}
