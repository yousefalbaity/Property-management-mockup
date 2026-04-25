import { AlertTriangle, Info, CheckCircle, Lightbulb, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import type { AiInsight } from '@/types'

const typeConfig = {
  warning: { icon: AlertTriangle, bg: 'bg-amber-50 dark:bg-amber-950/20', border: 'border-amber-200 dark:border-amber-800', icon_color: 'text-amber-600' },
  info: { icon: Info, bg: 'bg-blue-50 dark:bg-blue-950/20', border: 'border-blue-200 dark:border-blue-800', icon_color: 'text-blue-600' },
  success: { icon: CheckCircle, bg: 'bg-emerald-50 dark:bg-emerald-950/20', border: 'border-emerald-200 dark:border-emerald-800', icon_color: 'text-emerald-600' },
  prediction: { icon: Lightbulb, bg: 'bg-purple-50 dark:bg-purple-950/20', border: 'border-purple-200 dark:border-purple-800', icon_color: 'text-purple-600' },
}

export function AiInsightCards({ insights }: { insights: AiInsight[] }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Lightbulb className="w-4 h-4 text-primary" />
        <h2 className="text-sm font-semibold">AI Insights</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {insights.map((insight) => {
          const config = typeConfig[insight.type]
          const Icon = config.icon
          return (
            <div
              key={insight.id}
              className={cn('rounded-xl border p-4 flex gap-3', config.bg, config.border)}
            >
              <div className={`mt-0.5 shrink-0 ${config.icon_color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold leading-tight">{insight.title}</p>
                  {insight.metric !== undefined && (
                    <span className={cn('text-sm font-bold shrink-0', config.icon_color)}>
                      {insight.metric}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{insight.description}</p>
                {insight.action && (
                  <Link
                    href={insight.action}
                    className={cn('inline-flex items-center gap-1 text-xs font-medium mt-2', config.icon_color, 'hover:opacity-80')}
                  >
                    View details <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
