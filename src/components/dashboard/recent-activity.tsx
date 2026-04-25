import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge, paymentStatusBadge, maintenanceStatusBadge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface ActivityItem {
  id: string
  title: string
  subtitle: string
  meta: string
  status: string
  date: Date
}

interface Props {
  title: string
  items: ActivityItem[]
  href: string
}

export function RecentActivity({ title, items, href }: Props) {
  const isPayment = href.includes('payment')

  return (
    <Card>
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className="text-base">{title}</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href={href} className="gap-1 text-xs text-muted-foreground">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground px-6 pb-6">No recent activity</p>
        ) : (
          <ul className="divide-y divide-border">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-6 py-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.title}</p>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">{item.subtitle}</p>
                </div>
                <div className="shrink-0 text-right space-y-1">
                  <p className="text-sm font-semibold">{item.meta}</p>
                  <Badge
                    variant={isPayment
                      ? paymentStatusBadge(item.status)
                      : maintenanceStatusBadge(item.status)
                    }
                    className="text-[10px]"
                  >
                    {item.status.replace('_', ' ')}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
