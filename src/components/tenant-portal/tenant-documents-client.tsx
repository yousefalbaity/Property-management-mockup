'use client'

import { FileText, Download, File, FileImage, FileSpreadsheet } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'

function FileIcon({ mimeType }: { mimeType: string }) {
  if (mimeType.includes('image')) return <FileImage className="w-5 h-5 text-blue-500" />
  if (mimeType.includes('pdf')) return <FileText className="w-5 h-5 text-red-500" />
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return <FileSpreadsheet className="w-5 h-5 text-emerald-500" />
  return <File className="w-5 h-5 text-muted-foreground" />
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function TenantDocumentsClient({ documents }: { documents: any[] }) {
  const grouped = documents.reduce<Record<string, any[]>>((acc, doc) => {
    const cat = doc.category || 'Other'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(doc)
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Documents</h1>
          <p className="page-subtitle">View and download documents related to your tenancy</p>
        </div>
      </div>

      {documents.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No documents available yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([category, docs]) => (
            <div key={category}>
              <h2 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">{category}</h2>
              <div className="space-y-2">
                {docs.map((doc) => (
                  <div key={doc.id} className="flex items-center gap-4 rounded-xl border bg-card px-4 py-3">
                    <FileIcon mimeType={doc.mimeType} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{doc.originalName}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(doc.createdAt)} · {formatSize(doc.size)}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="outline" className="text-[10px] hidden sm:flex">
                        {doc.mimeType.split('/')[1]?.toUpperCase()}
                      </Badge>
                      <a
                        href={`/uploads/${doc.path}`}
                        download={doc.originalName}
                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
