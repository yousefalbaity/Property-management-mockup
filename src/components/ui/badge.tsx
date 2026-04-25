import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground',
        secondary: 'border-transparent bg-secondary text-secondary-foreground',
        destructive: 'border-transparent bg-destructive text-destructive-foreground',
        outline: 'text-foreground',
        success: 'border-transparent bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
        warning: 'border-transparent bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
        info: 'border-transparent bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
        purple: 'border-transparent bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }

// Convenience maps for status → variant
export function paymentStatusBadge(status: string) {
  const map: Record<string, VariantProps<typeof badgeVariants>['variant']> = {
    PAID: 'success',
    PENDING: 'warning',
    OVERDUE: 'destructive',
    PARTIAL: 'info',
    CANCELLED: 'outline',
  }
  return map[status] ?? 'outline'
}

export function maintenanceStatusBadge(status: string) {
  const map: Record<string, VariantProps<typeof badgeVariants>['variant']> = {
    NEW: 'info',
    ASSIGNED: 'purple',
    IN_PROGRESS: 'warning',
    COMPLETED: 'success',
    CLOSED: 'secondary',
  }
  return map[status] ?? 'outline'
}

export function priorityBadge(priority: string) {
  const map: Record<string, VariantProps<typeof badgeVariants>['variant']> = {
    LOW: 'secondary',
    MEDIUM: 'info',
    HIGH: 'warning',
    URGENT: 'destructive',
  }
  return map[priority] ?? 'outline'
}

export function unitStatusBadge(status: string) {
  const map: Record<string, VariantProps<typeof badgeVariants>['variant']> = {
    OCCUPIED: 'success',
    VACANT: 'warning',
    UNDER_MAINTENANCE: 'destructive',
    RESERVED: 'info',
  }
  return map[status] ?? 'outline'
}
