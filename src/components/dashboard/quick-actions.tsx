'use client'

import Link from 'next/link'
import { Plus, CreditCard, Wrench, FileBarChart } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function QuickActions() {
  const actions = [
    { label: 'Add Property', href: '/properties?new=1', icon: Plus },
    { label: 'Record Payment', href: '/payments?new=1', icon: CreditCard },
    { label: 'Maintenance', href: '/maintenance?new=1', icon: Wrench },
    { label: 'Reports', href: '/reports', icon: FileBarChart },
  ]

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((action) => (
        <Button key={action.href} variant="outline" size="sm" asChild>
          <Link href={action.href} className="gap-1.5">
            <action.icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{action.label}</span>
          </Link>
        </Button>
      ))}
    </div>
  )
}
