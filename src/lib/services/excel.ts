import ExcelJS from 'exceljs'
import { formatCurrency, formatDate } from '@/lib/utils'

const BRAND_COLOR = 'FFBE7D47'
const BRAND_LIGHT = 'FFFFF4E8'
const HEADER_FONT = { name: 'Calibri', bold: true, size: 11, color: { argb: 'FFFFFFFF' } }
const DATA_FONT = { name: 'Calibri', size: 10 }

function styleHeader(sheet: ExcelJS.Worksheet, columns: string[]) {
  const headerRow = sheet.getRow(1)
  headerRow.height = 28
  columns.forEach((_, i) => {
    const cell = headerRow.getCell(i + 1)
    cell.font = HEADER_FONT
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND_COLOR } }
    cell.alignment = { vertical: 'middle', horizontal: 'center' }
    cell.border = {
      bottom: { style: 'medium', color: { argb: 'FF8B5E2A' } },
    }
  })
}

function styleDataRow(row: ExcelJS.Row, isAlt: boolean) {
  row.eachCell((cell) => {
    cell.font = DATA_FONT
    cell.alignment = { vertical: 'middle' }
    if (isAlt) {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: BRAND_LIGHT } }
    }
  })
}

export interface PaymentReportRow {
  property: string
  unit: string
  tenant: string
  period: string
  amount: number
  dueDate: Date
  paidDate: Date | null
  status: string
}

export async function generatePaymentsExcel(rows: PaymentReportRow[]): Promise<Buffer> {
  const wb = new ExcelJS.Workbook()
  wb.creator = 'Albaity Property Management'
  wb.created = new Date()

  const ws = wb.addWorksheet('Payments Report', {
    pageSetup: { paperSize: 9, orientation: 'landscape' },
    views: [{ state: 'frozen', ySplit: 1 }],
  })

  ws.columns = [
    { header: 'Property', key: 'property', width: 25 },
    { header: 'Unit', key: 'unit', width: 12 },
    { header: 'Tenant', key: 'tenant', width: 22 },
    { header: 'Period', key: 'period', width: 16 },
    { header: 'Amount (SAR)', key: 'amount', width: 16 },
    { header: 'Due Date', key: 'dueDate', width: 14 },
    { header: 'Paid Date', key: 'paidDate', width: 14 },
    { header: 'Status', key: 'status', width: 14 },
  ]

  styleHeader(ws, ws.columns as any[])

  rows.forEach((row, i) => {
    const wsRow = ws.addRow({
      ...row,
      amount: row.amount,
      dueDate: formatDate(row.dueDate),
      paidDate: row.paidDate ? formatDate(row.paidDate) : '—',
    })
    styleDataRow(wsRow, i % 2 === 1)

    // Color status cell
    const statusCell = wsRow.getCell('status')
    const colors: Record<string, string> = {
      PAID: 'FF22C55E',
      OVERDUE: 'FFEF4444',
      PENDING: 'FFF59E0B',
      PARTIAL: 'FF3B82F6',
      CANCELLED: 'FF9CA3AF',
    }
    if (colors[row.status]) {
      statusCell.font = { ...DATA_FONT, bold: true, color: { argb: 'FFFFFFFF' } }
      statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: colors[row.status] } }
    }
    statusCell.alignment = { horizontal: 'center', vertical: 'middle' }
  })

  // Totals row
  const totalRow = ws.addRow({
    property: 'TOTAL',
    unit: '',
    tenant: '',
    period: '',
    amount: rows.reduce((s, r) => s + r.amount, 0),
    dueDate: '',
    paidDate: '',
    status: '',
  })
  totalRow.eachCell((cell) => {
    cell.font = { ...DATA_FONT, bold: true }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFDE68A' } }
  })

  ws.autoFilter = { from: 'A1', to: `H1` }

  return Buffer.from(await wb.xlsx.writeBuffer() as ArrayBuffer)
}

export interface MaintenanceReportRow {
  property: string
  unit: string
  category: string
  title: string
  priority: string
  status: string
  createdAt: Date
  completedDate: Date | null
  actualCost: number | null
  vendorName: string | null
}

export async function generateMaintenanceExcel(rows: MaintenanceReportRow[]): Promise<Buffer> {
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Maintenance Report', {
    views: [{ state: 'frozen', ySplit: 1 }],
  })

  ws.columns = [
    { header: 'Property', key: 'property', width: 22 },
    { header: 'Unit', key: 'unit', width: 12 },
    { header: 'Category', key: 'category', width: 16 },
    { header: 'Title', key: 'title', width: 30 },
    { header: 'Priority', key: 'priority', width: 12 },
    { header: 'Status', key: 'status', width: 14 },
    { header: 'Created', key: 'createdAt', width: 14 },
    { header: 'Completed', key: 'completedDate', width: 14 },
    { header: 'Cost (SAR)', key: 'actualCost', width: 14 },
    { header: 'Vendor', key: 'vendorName', width: 20 },
  ]

  styleHeader(ws, ws.columns as any[])

  rows.forEach((row, i) => {
    const wsRow = ws.addRow({
      ...row,
      createdAt: formatDate(row.createdAt),
      completedDate: row.completedDate ? formatDate(row.completedDate) : '—',
      actualCost: row.actualCost ?? 0,
      vendorName: row.vendorName ?? '—',
    })
    styleDataRow(wsRow, i % 2 === 1)
  })

  ws.autoFilter = { from: 'A1', to: 'J1' }

  return Buffer.from(await wb.xlsx.writeBuffer() as ArrayBuffer)
}
