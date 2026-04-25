'use client'

import { ScrollText } from 'lucide-react'
import { DataTable } from '@/components/shared/data-table'
import { Badge } from '@/components/ui/badge'
import { formatDateTime } from '@/lib/utils'

const ACTION_COLORS: Record<string, any> = {
  LOGIN: 'info',
  LOGOUT: 'secondary',
  CREATE: 'success',
  UPDATE: 'warning',
  DELETE: 'destructive',
  UPLOAD: 'purple',
  DOWNLOAD: 'info',
  EXPORT: 'info',
  PAYMENT_ADDED: 'success',
  DISTRIBUTION_RELEASED: 'success',
  REPORT_GENERATED: 'info',
  BACKUP_CREATED: 'success',
  PASSWORD_CHANGED: 'warning',
}

export function AuditLogsClient({ logs }: { logs: any[] }) {
  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Audit Logs</h1>
          <p className="page-subtitle">System activity and change history</p>
        </div>
      </div>

      <DataTable
        data={logs}
        searchKeys={['entity', 'details']}
        searchPlaceholder="Search logs..."
        columns={[
          {
            key: 'action',
            header: 'Action',
            render: (l) => (
              <Badge variant={ACTION_COLORS[l.action] ?? 'outline'} className="font-mono text-[10px]">
                {l.action}
              </Badge>
            ),
          },
          { key: 'entity', header: 'Entity', render: (l) => <span className="text-sm font-medium">{l.entity}</span> },
          {
            key: 'user',
            header: 'User',
            render: (l) => l.user?.name ?? <span className="text-muted-foreground">System</span>,
          },
          {
            key: 'details',
            header: 'Details',
            render: (l) => <span className="text-xs text-muted-foreground truncate max-w-[250px] block">{l.details ?? '—'}</span>,
          },
          { key: 'createdAt', header: 'Time', render: (l) => <span className="text-xs text-muted-foreground">{formatDateTime(l.createdAt)}</span> },
        ]}
        emptyMessage="No audit logs"
        pageSize={20}
      />
    </div>
  )
}
