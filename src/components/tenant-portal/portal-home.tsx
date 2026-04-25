'use client'

import { Home, CreditCard, Wrench, FileText, Calendar, Building2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge, paymentStatusBadge, maintenanceStatusBadge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { formatCurrency, formatDate, getDaysUntil, isOverdue } from '@/lib/utils'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export function TenantPortalHome({ tenant }: { tenant: any }) {
  const contract = tenant.contracts[0]
  const unit = tenant.unit
  const property = unit?.property

  const contractDaysLeft = contract ? getDaysUntil(contract.endDate) : null
  const overduePayments = tenant.payments.filter((p: any) => p.status === 'OVERDUE')
  const pendingPayments = tenant.payments.filter((p: any) => p.status === 'PENDING')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Welcome, {tenant.name.split(' ')[0]}</h1>
        <p className="page-subtitle">Your home at {property?.name}</p>
      </div>

      {/* Unit details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="lg:col-span-2">
          <CardContent className="pt-5">
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Home className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="font-bold text-lg">Unit {unit?.unitNumber}</p>
                <p className="text-muted-foreground text-sm">{property?.name}</p>
                <p className="text-muted-foreground text-xs mt-0.5">{property?.address}, {property?.city}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {contract && (
          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <p className="text-xs text-muted-foreground">Contract</p>
              </div>
              <p className="font-bold">{formatCurrency(contract.rentAmount)}<span className="text-xs font-normal text-muted-foreground">/mo</span></p>
              <p className="text-xs text-muted-foreground mt-1">
                {formatDate(contract.startDate)} — {formatDate(contract.endDate)}
              </p>
              {contractDaysLeft !== null && (
                <p className={`text-xs mt-1 font-medium ${contractDaysLeft < 30 ? 'text-amber-600' : 'text-muted-foreground'}`}>
                  {contractDaysLeft > 0 ? `${contractDaysLeft} days remaining` : 'Expired'}
                </p>
              )}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="pt-5">
            <div className="flex items-center gap-2 mb-2">
              <CreditCard className="w-4 h-4 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Payments</p>
            </div>
            {overduePayments.length > 0 ? (
              <>
                <p className="font-bold text-red-600">{overduePayments.length} Overdue</p>
                <p className="text-xs text-muted-foreground mt-1">{formatCurrency(overduePayments.reduce((s: number, p: any) => s + p.amount, 0))} due</p>
              </>
            ) : pendingPayments.length > 0 ? (
              <>
                <p className="font-bold text-amber-600">{pendingPayments.length} Pending</p>
                <p className="text-xs text-muted-foreground mt-1">Next: {formatDate(pendingPayments[0]?.dueDate)}</p>
              </>
            ) : (
              <p className="font-bold text-emerald-600">Up to date</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Payment reminder if overdue */}
      {overduePayments.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/20 p-4">
          <p className="text-sm font-semibold text-red-700 dark:text-red-400">
            You have {overduePayments.length} overdue payment{overduePayments.length !== 1 ? 's' : ''}.
            Please make your payment through the Ejar platform.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment history */}
        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base">Payment History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {tenant.payments.length === 0 ? (
              <p className="text-sm text-muted-foreground px-6 pb-4">No payment records</p>
            ) : (
              <ul className="divide-y divide-border">
                {tenant.payments.slice(0, 6).map((p: any) => (
                  <li key={p.id} className="flex items-center justify-between px-6 py-3">
                    <div>
                      <p className="text-sm font-medium">{p.period}</p>
                      <p className="text-xs text-muted-foreground">Due {formatDate(p.dueDate)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{formatCurrency(p.amount)}</p>
                      <Badge variant={paymentStatusBadge(p.status)} className="text-[10px]">{p.status}</Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Maintenance requests */}
        <Card>
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base">Maintenance Requests</CardTitle>
            <Button variant="outline" size="sm" asChild>
              <Link href="/portal/maintenance">New Request</Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {tenant.maintenanceReqs.length === 0 ? (
              <p className="text-sm text-muted-foreground px-6 pb-4">No maintenance requests</p>
            ) : (
              <ul className="divide-y divide-border">
                {tenant.maintenanceReqs.map((m: any) => (
                  <li key={m.id} className="px-6 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium">{m.title}</p>
                        <p className="text-xs text-muted-foreground">{m.category.name} · {formatDate(m.createdAt)}</p>
                      </div>
                      <Badge variant={maintenanceStatusBadge(m.status)} className="text-[10px] shrink-0">
                        {m.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
