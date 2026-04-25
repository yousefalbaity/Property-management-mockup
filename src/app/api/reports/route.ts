import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { generatePaymentsExcel, generateMaintenanceExcel } from '@/lib/services/excel'
import { format } from 'date-fns'

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth(['ADMIN', 'STAFF'])
  if (error) return error

  const body = await req.json()
  const {
    type = 'payments',
    propertyId,
    unitId,
    tenantId,
    status,
    dateFrom,
    dateTo,
    format: fmt = 'excel',
  } = body

  const dateFilter = {
    ...(dateFrom && { gte: new Date(dateFrom) }),
    ...(dateTo && { lte: new Date(dateTo) }),
  }

  if (type === 'payments') {
    const payments = await prisma.payment.findMany({
      where: {
        ...(propertyId && { propertyId }),
        ...(unitId && { unitId }),
        ...(tenantId && { tenantId }),
        ...(status && { status: status as any }),
        ...(Object.keys(dateFilter).length && { dueDate: dateFilter }),
      },
      include: {
        property: { select: { name: true } },
        unit: { select: { unitNumber: true } },
        tenant: { select: { name: true } },
      },
      orderBy: { dueDate: 'desc' },
    })

    const rows = payments.map((p) => ({
      property: p.property.name,
      unit: p.unit.unitNumber,
      tenant: p.tenant.name,
      period: p.period,
      amount: p.amount,
      dueDate: p.dueDate,
      paidDate: p.paidDate,
      status: p.status,
    }))

    if (fmt === 'excel') {
      const buffer = await generatePaymentsExcel(rows)
      await logAudit({
        userId: (session!.user as any).id,
        action: 'REPORT_GENERATED',
        entity: 'Report',
        details: `Generated payments Excel report`,
      })
      return new Response(new Uint8Array(buffer), {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="payments-report-${format(new Date(), 'yyyy-MM-dd')}.xlsx"`,
        },
      })
    }
  }

  if (type === 'maintenance') {
    const requests = await prisma.maintenanceRequest.findMany({
      where: {
        ...(propertyId && { propertyId }),
        ...(status && { status: status as any }),
        ...(Object.keys(dateFilter).length && { createdAt: dateFilter }),
      },
      include: {
        property: { select: { name: true } },
        unit: { select: { unitNumber: true } },
        category: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    })

    const rows = requests.map((r) => ({
      property: r.property.name,
      unit: r.unit?.unitNumber ?? '—',
      category: r.category.name,
      title: r.title,
      priority: r.priority,
      status: r.status,
      createdAt: r.createdAt,
      completedDate: r.completedDate,
      actualCost: r.actualCost,
      vendorName: r.vendorName,
    }))

    const buffer = await generateMaintenanceExcel(rows)
    await logAudit({
      userId: (session!.user as any).id,
      action: 'REPORT_GENERATED',
      entity: 'Report',
      details: `Generated maintenance Excel report`,
    })

    return new Response(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="maintenance-report-${format(new Date(), 'yyyy-MM-dd')}.xlsx"`,
      },
    })
  }

  return apiError('Unknown report type')
}
