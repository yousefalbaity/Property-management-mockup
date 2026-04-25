import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { formatCurrency, formatDate } from '@/lib/utils'

interface StakeholderReportData {
  period: string
  stakeholderName: string
  ownershipPercentage: number
  totalIncome: number
  totalExpenses: number
  netProfit: number
  shareAmount: number
  propertyDetails: Array<{ name: string; income: number; expenses: number }>
}

export function generateStakeholderPdf(data: StakeholderReportData): Buffer {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  // Header
  doc.setFillColor(190, 125, 71) // brand-500
  doc.rect(0, 0, 210, 40, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.text('Albaity Family Property Management', 15, 18)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'normal')
  doc.text('Property Performance Report', 15, 28)
  doc.text(`Period: ${data.period}`, 15, 36)

  // Reset text color
  doc.setTextColor(50, 50, 50)
  let y = 55

  // Stakeholder info
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text('Prepared for:', 15, y)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(18)
  doc.setTextColor(190, 125, 71)
  doc.text(data.stakeholderName, 15, y + 8)
  doc.setTextColor(50, 50, 50)
  doc.setFontSize(11)
  doc.text(`Ownership Share: ${data.ownershipPercentage.toFixed(2)}%`, 15, y + 18)
  y += 35

  // Summary boxes
  const summaryData = [
    ['Total Income', formatCurrency(data.totalIncome)],
    ['Total Expenses', formatCurrency(data.totalExpenses)],
    ['Net Profit', formatCurrency(data.netProfit)],
    ['Your Share', formatCurrency(data.shareAmount)],
  ]

  const boxWidth = 42
  const boxHeight = 22
  const startX = 15

  summaryData.forEach(([label, value], i) => {
    const x = startX + i * (boxWidth + 4)
    doc.setFillColor(250, 246, 242) // brand-50
    doc.roundedRect(x, y, boxWidth, boxHeight, 2, 2, 'F')
    doc.setDrawColor(190, 125, 71)
    doc.roundedRect(x, y, boxWidth, boxHeight, 2, 2, 'S')
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(120, 80, 40)
    doc.text(label, x + boxWidth / 2, y + 7, { align: 'center' })
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(50, 50, 50)
    doc.text(value, x + boxWidth / 2, y + 16, { align: 'center' })
  })

  y += boxHeight + 15

  // Property breakdown
  if (data.propertyDetails.length > 0) {
    doc.setFontSize(13)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(50, 50, 50)
    doc.text('Property Breakdown', 15, y)
    y += 6

    autoTable(doc, {
      startY: y,
      head: [['Property', 'Income', 'Expenses', 'Net Profit', 'Your Share']],
      body: data.propertyDetails.map((p) => {
        const net = p.income - p.expenses
        const share = net * (data.ownershipPercentage / 100)
        return [
          p.name,
          formatCurrency(p.income),
          formatCurrency(p.expenses),
          formatCurrency(net),
          formatCurrency(share),
        ]
      }),
      styles: { fontSize: 9, cellPadding: 4 },
      headStyles: { fillColor: [190, 125, 71], textColor: 255 },
      alternateRowStyles: { fillColor: [250, 246, 242] },
      margin: { left: 15, right: 15 },
    })

    y = (doc as any).lastAutoTable.finalY + 15
  }

  // Payment advice
  doc.setFillColor(250, 246, 242)
  doc.roundedRect(15, y, 180, 35, 3, 3, 'F')
  doc.setDrawColor(190, 125, 71)
  doc.roundedRect(15, y, 180, 35, 3, 3, 'S')
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(190, 125, 71)
  doc.text('Payment Advice', 105, y + 8, { align: 'center' })
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(50, 50, 50)
  doc.text(`Distribution Amount: ${formatCurrency(data.shareAmount)}`, 105, y + 17, { align: 'center' })
  doc.text(`Period: ${data.period}  |  Generated: ${formatDate(new Date())}`, 105, y + 25, { align: 'center' })

  // Footer
  const pageHeight = doc.internal.pageSize.height
  doc.setFontSize(8)
  doc.setTextColor(150, 150, 150)
  doc.text('Albaity Family Property Management — Confidential', 105, pageHeight - 8, { align: 'center' })

  return Buffer.from(doc.output('arraybuffer'))
}

export function generatePaymentReceiptPdf(params: {
  receiptNo: string
  tenantName: string
  unitNumber: string
  propertyName: string
  amount: number
  period: string
  paidDate: string
  paymentMethod?: string
}): Buffer {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' })

  doc.setFillColor(190, 125, 71)
  doc.rect(0, 0, 148, 30, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text('PAYMENT RECEIPT', 74, 14, { align: 'center' })
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text('Albaity Family Property Management', 74, 23, { align: 'center' })

  doc.setTextColor(50, 50, 50)
  let y = 40

  const rows = [
    ['Receipt No.', params.receiptNo],
    ['Tenant', params.tenantName],
    ['Property', params.propertyName],
    ['Unit', params.unitNumber],
    ['Period', params.period],
    ['Amount', formatCurrency(params.amount)],
    ['Payment Date', params.paidDate],
    ...(params.paymentMethod ? [['Payment Method', params.paymentMethod]] : []),
  ]

  rows.forEach(([label, value]) => {
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(120, 80, 40)
    doc.text(label + ':', 15, y)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(50, 50, 50)
    doc.text(value, 60, y)
    y += 9
  })

  doc.setFontSize(8)
  doc.setTextColor(150, 150, 150)
  doc.text('This is a computer-generated receipt.', 74, 195, { align: 'center' })

  return Buffer.from(doc.output('arraybuffer'))
}
