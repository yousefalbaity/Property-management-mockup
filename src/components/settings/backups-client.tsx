'use client'

import { useState } from 'react'
import { DatabaseBackup, Download, CheckCircle, XCircle, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDateTime } from '@/lib/utils'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

export function BackupsClient({ backups }: { backups: any[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleBackup = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'manual' }),
      })
      const json = await res.json()
      if (!res.ok || json.data?.status === 'FAILED') {
        toast.error('Backup failed: ' + (json.data?.error ?? 'Unknown error'))
      } else {
        toast.success('Backup created successfully')
        router.refresh()
      }
    } finally { setLoading(false) }
  }

  const statusIcon = (status: string) => {
    if (status === 'COMPLETED') return <CheckCircle className="w-4 h-4 text-emerald-600" />
    if (status === 'FAILED') return <XCircle className="w-4 h-4 text-red-600" />
    return <Clock className="w-4 h-4 text-amber-600 animate-spin" />
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="page-header">
        <div>
          <h1 className="page-title">Database Backups</h1>
          <p className="page-subtitle">Manage and download database backups</p>
        </div>
        <Button onClick={handleBackup} loading={loading}>
          <DatabaseBackup className="w-4 h-4" /> Create Backup
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Backup History</CardTitle>
        </CardHeader>
        <CardContent>
          {backups.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <DatabaseBackup className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No backups yet. Create your first backup.</p>
            </div>
          ) : (
            <div className="rounded-xl border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/50 border-b">
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Filename</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Type</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Size</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Status</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {backups.map((b) => (
                    <tr key={b.id}>
                      <td className="px-4 py-3 font-mono text-xs truncate max-w-[200px]">{b.filename}</td>
                      <td className="px-4 py-3 capitalize">{b.type}</td>
                      <td className="px-4 py-3 text-muted-foreground">{b.size ? `${(b.size / 1024).toFixed(1)} KB` : '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          {statusIcon(b.status)}
                          <span className="text-xs capitalize">{b.status.toLowerCase()}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{formatDateTime(b.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-amber-200 bg-amber-50/50 dark:bg-amber-950/10">
        <CardContent className="pt-5 text-sm text-amber-800 dark:text-amber-400 space-y-1">
          <p className="font-semibold">Production Note</p>
          <p>For production environments, integrate with cloud storage (AWS S3, Google Cloud Storage) and configure automated scheduled backups. Update <code className="font-mono bg-amber-100 dark:bg-amber-900/30 px-1 rounded">src/lib/services/backup.ts</code> accordingly.</p>
        </CardContent>
      </Card>
    </div>
  )
}
