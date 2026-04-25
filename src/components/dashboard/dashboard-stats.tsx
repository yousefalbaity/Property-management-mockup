import { Building2, DoorOpen, TrendingUp, AlertTriangle, CreditCard, Wrench, Calendar, Users } from 'lucide-react'
import { formatCurrency, formatPercent } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'
import type { DashboardStats } from '@/types'

interface Props {
  stats: DashboardStats
}

export function DashboardStats({ stats }: Props) {
  const cards = [
    {
      title: 'Total Properties',
      value: stats.totalProperties,
      icon: Building2,
      color: 'text-brand-600',
      bg: 'bg-brand-50 dark:bg-brand-950/30',
      href: '/properties',
    },
    {
      title: 'Total Units',
      value: stats.totalUnits,
      icon: DoorOpen,
      color: 'text-blue-600',
      bg: 'bg-blue-50 dark:bg-blue-950/30',
      href: '/units',
    },
    {
      title: 'Occupancy Rate',
      value: formatPercent(stats.occupancyRate),
      icon: TrendingUp,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
      extra: (
        <div className="mt-2 space-y-1">
          <Progress value={stats.occupancyRate} className="h-1.5" />
          <p className="text-xs text-muted-foreground">
            {stats.occupiedUnits} occupied · {stats.vacantUnits} vacant
          </p>
        </div>
      ),
    },
    {
      title: 'Rent Collected (Month)',
      value: formatCurrency(stats.totalRentCollected),
      icon: CreditCard,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
      extra: (
        <p className="text-xs text-muted-foreground mt-1">
          of {formatCurrency(stats.expectedRentThisMonth)} expected
        </p>
      ),
    },
    {
      title: 'Overdue Rent',
      value: formatCurrency(stats.overdueRent),
      icon: AlertTriangle,
      color: 'text-red-600',
      bg: 'bg-red-50 dark:bg-red-950/30',
      href: '/payments?status=OVERDUE',
    },
    {
      title: 'Open Maintenance',
      value: stats.openMaintenanceRequests,
      icon: Wrench,
      color: 'text-amber-600',
      bg: 'bg-amber-50 dark:bg-amber-950/30',
      href: '/maintenance',
    },
    {
      title: 'Total Maintenance Cost',
      value: formatCurrency(stats.maintenanceCostTotal),
      icon: Calendar,
      color: 'text-purple-600',
      bg: 'bg-purple-50 dark:bg-purple-950/30',
      extra: (
        <p className="text-xs text-muted-foreground mt-1">
          Avg: {formatCurrency(stats.avgMaintenanceCost)} per request
        </p>
      ),
    },
    {
      title: 'Vacant Units',
      value: stats.vacantUnits,
      icon: Users,
      color: 'text-orange-600',
      bg: 'bg-orange-50 dark:bg-orange-950/30',
      href: '/units?status=VACANT',
    },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <a
          key={card.title}
          href={card.href ?? '#'}
          className={`stat-card ${card.href ? 'cursor-pointer' : 'cursor-default'}`}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-muted-foreground truncate">{card.title}</p>
              <p className="text-2xl font-bold mt-1 tabular-nums">{card.value}</p>
              {card.extra}
            </div>
            <div className={`w-10 h-10 rounded-lg ${card.bg} flex items-center justify-center shrink-0 ml-3`}>
              <card.icon className={`w-5 h-5 ${card.color}`} />
            </div>
          </div>
        </a>
      ))}
    </div>
  )
}
