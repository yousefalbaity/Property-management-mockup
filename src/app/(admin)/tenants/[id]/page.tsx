import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge, paymentStatusBadge, maintenanceStatusBadge, priorityBadge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatDate, getDaysUntil } from '@/lib/utils'
import { User, Phone, Mail, IdCard, MapPin, Calendar, ArrowLeft, Building2, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import type { Metadata } from 'next'

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const t = await prisma.tenant.findUnique({ where: { id: params.id }, select: { name: true } })
  return { title: t?.name ?? 'Tenant' }
}

export default async function TenantDetailPage({ params }: { params: { id: string } }) {
  const tenant = await prisma.tenant.findUnique({
    where: { id: params.id },
    include: {
      unit: { include: { property: { select: { id: true, name: true, address: true, city: true } } } },
      contracts: { orderBy: { createdAt: 'desc' } },
      payments: { orderBy: { dueDate: 'desc' }, take: 24 },
      maintenanceReqs: {
        include: { category: true },
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
      occupants: true,
      documents: { orderBy: { createdAt: 'desc' } },
    },
  })

  if (!tenant) notFound()

  const activeContract = tenant.contracts.find((c) => c.isActive)
  const daysLeft = activeContract ? getDaysUntil(activeContract.endDate) : null
  const overdueCount = tenant.payments.filter((p) => p.status === 'OVERDUE').length
  const totalPaid = tenant.payments.filter((p) => p.status === 'PAID').reduce((s, p) => s + p.amount, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link href="/tenants" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-3">
          <ArrowLeft className="w-4 h-4" /> Back to Tenants
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-2xl font-bold text-primary">
              {tenant.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
            </div>
            <div>
              <h1 className="page-title">{tenant.name}</h1>
              <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground flex-wrap">
                <span className="flex items-center gap-1"><IdCard className="w-3.5 h-3.5" />{tenant.nationalId}</span>
                {tenant.phone && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{tenant.phone}</span>}
                {tenant.email && <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{tenant.email}</span>}
              </div>
            </div>
          </div>
          <Badge variant={tenant.isActive ? 'success' : 'secondary'} className="shrink-0">
            {tenant.isActive ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="stat-card">
          <p className="text-xs text-muted-foreground">Unit</p>
          <p className="text-lg font-bold mt-1">{tenant.unit ? `Unit ${tenant.unit.unitNumber}` : '—'}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{tenant.unit?.property?.name}</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-muted-foreground">Monthly Rent</p>
          <p className="text-lg font-bold mt-1">{activeContract ? formatCurrency(activeContract.rentAmount) : '—'}</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-muted-foreground">Total Paid</p>
          <p className="text-lg font-bold mt-1">{formatCurrency(totalPaid)}</p>
        </div>
        <div className={`stat-card ${overdueCount > 0 ? 'border-red-300 bg-red-50 dark:bg-red-950/20' : ''}`}>
          <p className="text-xs text-muted-foreground">Overdue</p>
          <p className={`text-lg font-bold mt-1 ${overdueCount > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
            {overdueCount > 0 ? `${overdueCount} payment${overdueCount > 1 ? 's' : ''}` : 'All clear'}
          </p>
        </div>
      </div>

      {/* Contract alert */}
      {activeContract && daysLeft !== null && daysLeft < 60 && (
        <div className={`rounded-xl border px-4 py-3 flex items-center gap-3 text-sm ${daysLeft < 0 ? 'border-red-300 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400' : 'border-amber-300 bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400'}`}>
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {daysLeft < 0 ? `Contract expired ${Math.abs(daysLeft)} days ago.` : `Contract expires in ${daysLeft} days (${formatDate(activeContract.endDate)}).`}
        </div>
      )}

      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">Details</TabsTrigger>
          <TabsTrigger value="payments">Payments ({tenant.payments.length})</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance ({tenant.maintenanceReqs.length})</TabsTrigger>
          <TabsTrigger value="documents">Documents ({tenant.documents.length})</TabsTrigger>
        </TabsList>

        {/* Details Tab */}
        <TabsContent value="info" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <Row icon={<User className="w-4 h-4" />} label="Full Name" value={tenant.name} />
                <Row icon={<IdCard className="w-4 h-4" />} label="National ID" value={tenant.nationalId} />
                <Row icon={<Phone className="w-4 h-4" />} label="Phone" value={tenant.phone} />
                {tenant.email && <Row icon={<Mail className="w-4 h-4" />} label="Email" value={tenant.email} />}
                {tenant.emergencyContact && <Row icon={<Phone className="w-4 h-4" />} label="Emergency Contact" value={tenant.emergencyContact} />}
                {tenant.moveInDate && <Row icon={<Calendar className="w-4 h-4" />} label="Move-in Date" value={formatDate(tenant.moveInDate)} />}
                {tenant.moveOutDate && <Row icon={<Calendar className="w-4 h-4" />} label="Move-out Date" value={formatDate(tenant.moveOutDate)} />}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Unit & Contract</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {tenant.unit && (
                  <>
                    <Row icon={<Building2 className="w-4 h-4" />} label="Property" value={tenant.unit.property?.name ?? '—'} />
                    <Row icon={<MapPin className="w-4 h-4" />} label="Unit" value={`Unit ${tenant.unit.unitNumber}`} />
                  </>
                )}
                {activeContract && (
                  <>
                    <Row icon={<Calendar className="w-4 h-4" />} label="Contract Start" value={formatDate(activeContract.startDate)} />
                    <Row icon={<Calendar className="w-4 h-4" />} label="Contract End" value={formatDate(activeContract.endDate)} />
                    <Row icon={<Calendar className="w-4 h-4" />} label="Rent" value={formatCurrency(activeContract.rentAmount) + ' / month'} />
                    {activeContract.depositAmount > 0 && <Row icon={<Calendar className="w-4 h-4" />} label="Deposit" value={formatCurrency(activeContract.depositAmount)} />}
                    {activeContract.ejarContractNo && <Row icon={<IdCard className="w-4 h-4" />} label="Ejar Contract" value={activeContract.ejarContractNo} />}
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {tenant.occupants.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Occupants ({tenant.occupants.length})</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/50 border-b">
                      {['Name', 'Relationship', 'National ID', 'Phone'].map((h) => (
                        <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {tenant.occupants.map((o) => (
                      <tr key={o.id}>
                        <td className="px-4 py-2.5 font-medium">{o.name}</td>
                        <td className="px-4 py-2.5 text-muted-foreground">{o.relationship}</td>
                        <td className="px-4 py-2.5 text-muted-foreground">{o.nationalId ?? '—'}</td>
                        <td className="px-4 py-2.5 text-muted-foreground">{o.phone ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}

          {tenant.notes && (
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Notes</CardTitle></CardHeader>
              <CardContent><p className="text-sm text-muted-foreground">{tenant.notes}</p></CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Payments Tab */}
        <TabsContent value="payments">
          <div className="rounded-xl border bg-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/50 border-b">
                  {['Period', 'Amount', 'Due Date', 'Paid Date', 'Method', 'Status'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tenant.payments.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-muted-foreground">No payment records</td></tr>
                ) : tenant.payments.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{p.period}</td>
                    <td className="px-4 py-3">{formatCurrency(p.amount)}</td>
                    <td className="px-4 py-3">{formatDate(p.dueDate)}</td>
                    <td className="px-4 py-3">{p.paidDate ? formatDate(p.paidDate) : <span className="text-muted-foreground">—</span>}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.paymentMethod ?? '—'}</td>
                    <td className="px-4 py-3">
                      <Badge variant={paymentStatusBadge(p.status)} className="text-[10px]">{p.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* Maintenance Tab */}
        <TabsContent value="maintenance">
          <div className="space-y-2">
            {tenant.maintenanceReqs.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">No maintenance requests</p>
            ) : tenant.maintenanceReqs.map((m) => (
              <div key={m.id} className="flex items-center justify-between rounded-xl border bg-card px-4 py-3 text-sm">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{m.title}</p>
                    <Badge variant={priorityBadge(m.priority)} className="text-[10px]">{m.priority}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{m.category.name} · {formatDate(m.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  {m.actualCost && <span className="text-xs font-medium text-muted-foreground">{formatCurrency(m.actualCost)}</span>}
                  <Badge variant={maintenanceStatusBadge(m.status)} className="text-[10px]">{m.status.replace('_', ' ')}</Badge>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents">
          {tenant.documents.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No documents uploaded</p>
          ) : (
            <div className="space-y-2">
              {tenant.documents.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between rounded-xl border bg-card px-4 py-3 text-sm">
                  <div>
                    <p className="font-medium">{doc.originalName}</p>
                    <p className="text-xs text-muted-foreground">{doc.category} · {formatDate(doc.createdAt)}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px]">{doc.mimeType.split('/')[1]}</Badge>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  )
}
