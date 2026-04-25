/**
 * AI assistant service — rule-based engine for demo.
 * Set AI_PROVIDER=openai or AI_PROVIDER=anthropic plus API keys
 * to upgrade to a real AI model.
 */

import { prisma } from '@/lib/prisma'
import { formatCurrency } from '@/lib/utils'
import type { AiInsight } from '@/types'

export interface AiQuery {
  question: string
  context?: Record<string, unknown>
}

export interface AiAnswer {
  answer: string
  confidence: 'high' | 'medium' | 'low'
  data?: Record<string, unknown>
}

// ─── Rule-Based Engine ──────────────────────────────────────────────────────

async function ruleBasedAnswer(query: AiQuery): Promise<AiAnswer> {
  const q = query.question.toLowerCase()

  // Highest overdue
  if (q.includes('overdue') && (q.includes('property') || q.includes('highest'))) {
    const overdue = await prisma.payment.groupBy({
      by: ['propertyId'],
      where: { status: 'OVERDUE' },
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } },
      take: 3,
    })
    const props = await prisma.property.findMany({
      where: { id: { in: overdue.map((o) => o.propertyId) } },
      select: { id: true, name: true },
    })
    const propMap = Object.fromEntries(props.map((p) => [p.id, p.name]))
    const lines = overdue
      .map((o) => `${propMap[o.propertyId] ?? o.propertyId}: ${formatCurrency(o._sum.amount ?? 0)}`)
      .join(', ')
    return {
      answer: `The properties with the highest overdue amounts are: ${lines}.`,
      confidence: 'high',
      data: { overdue },
    }
  }

  // Expected income this month
  if (q.includes('expected income') || q.includes('income this month')) {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    const expected = await prisma.payment.aggregate({
      where: { dueDate: { gte: startOfMonth, lte: endOfMonth }, status: { not: 'CANCELLED' } },
      _sum: { amount: true },
    })
    const collected = await prisma.payment.aggregate({
      where: { dueDate: { gte: startOfMonth, lte: endOfMonth }, status: 'PAID' },
      _sum: { amount: true },
    })
    return {
      answer: `Expected income this month: ${formatCurrency(expected._sum.amount ?? 0)}. Already collected: ${formatCurrency(collected._sum.amount ?? 0)}.`,
      confidence: 'high',
    }
  }

  // Stakeholder income
  if (q.includes('stakeholder') && (q.includes('receive') || q.includes('income') || q.includes('share'))) {
    const stakeholders = await prisma.stakeholder.findMany({
      where: { isActive: true },
      include: {
        shares: { include: { property: { select: { name: true } } } },
      },
    })
    if (!stakeholders.length) {
      return { answer: 'No active stakeholders found.', confidence: 'high' }
    }
    const now = new Date()
    const startOfYear = new Date(now.getFullYear(), 0, 1)
    const totalIncome = await prisma.payment.aggregate({
      where: { paidDate: { gte: startOfYear }, status: 'PAID' },
      _sum: { amount: true },
    })
    const income = totalIncome._sum.amount ?? 0
    const lines = stakeholders.map((s) => {
      const totalPct = s.shares.reduce((sum, sh) => sum + sh.percentage, 0) / 100
      return `${s.name}: ${formatCurrency(income * totalPct)} (${(totalPct * 100).toFixed(1)}%)`
    })
    return {
      answer: `Based on year-to-date income of ${formatCurrency(income)}, estimated stakeholder distributions: ${lines.join('; ')}.`,
      confidence: 'medium',
    }
  }

  // Maintenance cost prediction
  if (q.includes('maintenance') && (q.includes('cost') || q.includes('expect') || q.includes('predict'))) {
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)
    const recent = await prisma.maintenanceRequest.aggregate({
      where: { completedDate: { gte: sixMonthsAgo }, actualCost: { not: null } },
      _sum: { actualCost: true },
      _avg: { actualCost: true },
      _count: true,
    })
    const recentCount = (recent._count as any)._all ?? (recent._count as any) ?? 0
    const monthlyAvg = (recent._sum.actualCost ?? 0) / 6
    return {
      answer: `Based on the last 6 months, average monthly maintenance cost is ${formatCurrency(monthlyAvg)} (${recentCount} completed requests). Expected cost this month: ~${formatCurrency(monthlyAvg)}.`,
      confidence: 'medium',
    }
  }

  // Repeated maintenance
  if (q.includes('repeated') || (q.includes('units') && q.includes('maintenance problem'))) {
    const repeated = await prisma.maintenanceRequest.groupBy({
      by: ['unitId'],
      where: { unitId: { not: null } },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      having: { id: { _count: { gt: 2 } } },
      take: 5,
    })
    if (!repeated.length) {
      return { answer: 'No units with repeated maintenance problems found.', confidence: 'high' }
    }
    const units = await prisma.unit.findMany({
      where: { id: { in: repeated.map((r) => r.unitId!) } },
      include: { property: { select: { name: true } } },
    })
    const lines = repeated.map((r) => {
      const u = units.find((u) => u.id === r.unitId)
      return u ? `Unit ${u.unitNumber} at ${u.property.name} (${r._count.id} requests)` : r.unitId
    })
    return {
      answer: `Units with repeated maintenance requests: ${lines.join('; ')}.`,
      confidence: 'high',
    }
  }

  // Vacancy
  if (q.includes('vacant') || q.includes('vacancy') || q.includes('empty unit')) {
    const vacant = await prisma.unit.count({ where: { status: 'VACANT' } })
    const total = await prisma.unit.count()
    return {
      answer: `There are currently ${vacant} vacant units out of ${total} total units (${Math.round((vacant / total) * 100)}% vacancy rate).`,
      confidence: 'high',
    }
  }

  return {
    answer: "I can answer questions about overdue payments, expected income, stakeholder distributions, maintenance costs, and vacancy rates. Try asking about one of those topics.",
    confidence: 'low',
  }
}

export async function askAi(query: AiQuery): Promise<AiAnswer> {
  const provider = process.env.AI_PROVIDER ?? 'rule-based'

  if (provider === 'openai') {
    // TODO: connect to OpenAI
    // const { OpenAI } = require('openai')
    // const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    // const systemPrompt = '...'
    // const completion = await openai.chat.completions.create({ model: 'gpt-4o', messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: query.question }] })
    // return { answer: completion.choices[0].message.content, confidence: 'high' }
  }

  if (provider === 'anthropic') {
    // TODO: connect to Claude
    // const Anthropic = require('@anthropic-ai/sdk')
    // const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    // const msg = await client.messages.create({ model: 'claude-opus-4-7', max_tokens: 1024, messages: [{ role: 'user', content: query.question }] })
    // return { answer: msg.content[0].text, confidence: 'high' }
  }

  return ruleBasedAnswer(query)
}

export async function generateDashboardInsights(): Promise<AiInsight[]> {
  const insights: AiInsight[] = []

  const now = new Date()
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  // Overdue payments
  const overdue = await prisma.payment.aggregate({
    where: { status: 'OVERDUE' },
    _sum: { amount: true },
    _count: true,
  })
  const overdueCount = (overdue._count as any)._all ?? (overdue._count as any) ?? 0
  if (overdueCount > 0) {
    insights.push({
      id: 'overdue-payments',
      type: 'warning',
      title: 'Overdue Payments',
      description: `${overdueCount} payments overdue totalling ${formatCurrency(overdue._sum.amount ?? 0)}`,
      metric: overdueCount,
      action: '/payments?status=OVERDUE',
    })
  }

  // Contracts expiring soon
  const expiringSoon = await prisma.contract.count({
    where: { isActive: true, endDate: { gte: now, lte: endOfMonth } },
  })
  if (expiringSoon > 0) {
    insights.push({
      id: 'expiring-contracts',
      type: 'warning',
      title: 'Contracts Expiring This Month',
      description: `${expiringSoon} contract(s) expire before end of month`,
      metric: expiringSoon,
      action: '/tenants',
    })
  }

  // Open maintenance requests
  const openMaintenance = await prisma.maintenanceRequest.count({
    where: { status: { in: ['NEW', 'ASSIGNED', 'IN_PROGRESS'] } },
  })
  if (openMaintenance > 0) {
    insights.push({
      id: 'open-maintenance',
      type: 'info',
      title: 'Open Maintenance Requests',
      description: `${openMaintenance} request(s) are currently open or in-progress`,
      metric: openMaintenance,
      action: '/maintenance',
    })
  }

  // Overdue preventive work orders
  const overdueWorkOrders = await prisma.workOrder.count({
    where: { status: 'OVERDUE' },
  })
  if (overdueWorkOrders > 0) {
    insights.push({
      id: 'overdue-workorders',
      type: 'warning',
      title: 'Overdue Preventive Maintenance',
      description: `${overdueWorkOrders} work order(s) are overdue`,
      metric: overdueWorkOrders,
      action: '/preventive-maintenance',
    })
  }

  // Vacancy insight
  const [vacantCount, totalUnits] = await Promise.all([
    prisma.unit.count({ where: { status: 'VACANT' } }),
    prisma.unit.count(),
  ])
  if (totalUnits > 0) {
    const vacancyRate = Math.round((vacantCount / totalUnits) * 100)
    if (vacancyRate > 20) {
      insights.push({
        id: 'high-vacancy',
        type: 'warning',
        title: 'High Vacancy Rate',
        description: `${vacancyRate}% of units are vacant (${vacantCount} of ${totalUnits})`,
        metric: `${vacancyRate}%`,
        action: '/units',
      })
    } else {
      insights.push({
        id: 'good-occupancy',
        type: 'success',
        title: 'Good Occupancy Rate',
        description: `${100 - vacancyRate}% occupancy — ${totalUnits - vacantCount} of ${totalUnits} units occupied`,
        metric: `${100 - vacancyRate}%`,
      })
    }
  }

  return insights
}
