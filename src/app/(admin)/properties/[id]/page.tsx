import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { auth } from '@/lib/auth'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge, unitStatusBadge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { formatCurrency, formatDate, formatPercent } from '@/lib/utils'
import { MapPin, ExternalLink, Building2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import type { Metadata } from 'next'

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const p = await prisma.property.findUnique({ where: { id: params.id }, select: { name: true } })
  return { title: p?.name ?? 'Property' }
}

export default async function PropertyDetailPage({ params }: { params: { id: string } }) {
  const property = await prisma.property.findUnique({
    where: { id: params.id },
    include: {
      units: {
        include: {
          tenants: { where: { isActive: true }, select: { name: true } },
          contracts: { where: { isActive: true }, select: { rentAmount: true, endDate: true }, take: 1 },
        },
        orderBy: { unitNumber: 'asc' },
      },
      maintenanceReqs: {
        include: { category: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
      documents: { orderBy: { createdAt: 'desc' } },
      stakeholderShares: { include: { stakeholder: { select: { name: true } } } },
    },
  })

  if (!property) notFound()

  const occupiedUnits = property.units.filter((u) => u.status === 'OCCUPIED').length
  const vacantUnits = property.units.filter((u) => u.status === 'VACANT').length
  const occupancyRate = property.units.length > 0 ? Math.round((occupiedUnits / property.units.length) * 100) : 0
  const monthlyRevenue = property.units
    .filter((u) => u.status === 'OCCUPIED')
    .reduce((sum, u) => sum + (u.contracts[0]?.rentAmount ?? u.rentAmount), 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link href="/properties" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-3">
          <ArrowLeft className="w-4 h-4" /> Back to Properties
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="page-title">{property.name}</h1>
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-0.5">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{property.address}, {property.city}</span>
                  {property.locationUrl && (
                    <a href={property.locationUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-3.5 h-3.5 text-primary ml-1" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
          <Badge variant={property.status === 'ACTIVE' ? 'success' : 'warning'} className="shrink-0">
            {property.status.replace('_', ' ')}
          </Badge>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Units', value: property.units.length },
          { label: 'Occupied', value: occupiedUnits },
          { label: 'Occupancy Rate', value: formatPercent(occupancyRate) },
          { label: 'Monthly Revenue', value: formatCurrency(monthlyRevenue) },
        ].map((kpi) => (
          <div key={kpi.label} className="stat-card">
            <p className="text-xs text-muted-foreground">{kpi.label}</p>
            <p className="text-xl font-bold mt-1">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <Progress value={occupancyRate} className="h-2 flex-1 mr-4" />
        <span>{occupiedUnits} occupied · {vacantUnits} vacant</span>
      </div>

      <Tabs defaultValue="units">
        <TabsList>
          <TabsTrigger value="units">Units ({property.units.length})</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance ({property.maintenanceReqs.length})</TabsTrigger>
          <TabsTrigger value="stakeholders">Ownership</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
        </TabsList>

        <TabsContent value="units">
          <div className="rounded-xl border bg-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/50 border-b">
                  {['Unit', 'Type', 'Tenant', 'Rent', 'Status'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {property.units.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">Unit {u.unitNumber}</td>
                    <td className="px-4 py-3 text-muted-foreground">{u.unitType}</td>
                    <td className="px-4 py-3">{u.tenants[0]?.name ?? <span className="text-muted-foreground">—</span>}</td>
                    <td className="px-4 py-3">{formatCurrency(u.contracts[0]?.rentAmount ?? u.rentAmount)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={unitStatusBadge(u.status)} className="text-[10px]">
                        {u.status.replace('_', ' ')}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="maintenance">
          <div className="space-y-2">
            {property.maintenanceReqs.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">No maintenance requests</p>
            ) : property.maintenanceReqs.map((m) => (
              <div key={m.id} className="flex items-center justify-between rounded-xl border bg-card px-4 py-3 text-sm">
                <div>
                  <p className="font-medium">{m.title}</p>
                  <p className="text-xs text-muted-foreground">{m.category.name} · {formatDate(m.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  {m.actualCost && <span className="text-xs font-medium">{formatCurrency(m.actualCost)}</span>}
                  <Badge variant="secondary" className="text-[10px]">{m.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="stakeholders">
          {property.stakeholderShares.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No ownership shares defined</p>
          ) : (
            <div className="space-y-2">
              {property.stakeholderShares.map((sh) => (
                <div key={sh.id} className="flex items-center justify-between rounded-xl border bg-card px-4 py-3">
                  <p className="font-medium text-sm">{sh.stakeholder.name}</p>
                  <span className="text-primary font-bold">{sh.percentage}%</span>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="documents">
          {property.documents.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No documents uploaded</p>
          ) : (
            <div className="space-y-2">
              {property.documents.map((doc) => (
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
