import path from 'path'
import fs from 'fs/promises'
import { sanitizeFilename } from '@/lib/utils'
import type { FileUploadResult } from '@/types'

const UPLOAD_ROOT = process.env.UPLOAD_DIR ?? './public/uploads'
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE_MB ?? '10') * 1024 * 1024

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg', 'image/png', 'image/webp', 'image/gif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
])

export interface UploadContext {
  propertyName?: string
  unitNumber?: string
  tenantId?: string
  tenantName?: string
  category: string
}

function buildUploadPath(context: UploadContext): string {
  const parts = [UPLOAD_ROOT]

  if (context.propertyName) {
    parts.push('properties', sanitizeFilename(context.propertyName))

    if (context.unitNumber) {
      parts.push('units', sanitizeFilename(context.unitNumber))

      if (context.tenantId) {
        const tenantFolder = context.tenantName
          ? sanitizeFilename(context.tenantName)
          : context.tenantId
        parts.push('tenants', tenantFolder, context.category)
      }
    }
  } else if (context.category === 'stakeholder') {
    parts.push('stakeholders')
  } else if (context.category === 'backup') {
    parts.push('backups')
  } else {
    parts.push(context.category)
  }

  return path.join(...parts)
}

export async function saveUploadedFile(
  file: File,
  context: UploadContext
): Promise<FileUploadResult> {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File size exceeds ${process.env.MAX_FILE_SIZE_MB ?? 10}MB limit`)
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error(`File type ${file.type} is not allowed`)
  }

  const uploadDir = buildUploadPath(context)
  await fs.mkdir(uploadDir, { recursive: true })

  const ext = path.extname(file.name) || ''
  const base = sanitizeFilename(path.basename(file.name, ext))
  const timestamp = Date.now()
  const filename = `${timestamp}_${base}${ext}`
  const filePath = path.join(uploadDir, filename)

  const buffer = Buffer.from(await file.arrayBuffer())
  await fs.writeFile(filePath, buffer)

  const relativePath = filePath.replace(process.cwd(), '').replace(/^\/public/, '')

  return {
    name: filename,
    originalName: file.name,
    path: filePath,
    mimeType: file.type,
    size: file.size,
    url: relativePath,
  }
}

export async function deleteFile(filePath: string): Promise<void> {
  try {
    await fs.unlink(filePath)
  } catch {
    // File may already be gone
  }
}

export async function ensureUploadDirs(): Promise<void> {
  const dirs = [
    UPLOAD_ROOT,
    path.join(UPLOAD_ROOT, 'properties'),
    path.join(UPLOAD_ROOT, 'stakeholders'),
    path.join(UPLOAD_ROOT, 'backups'),
    path.join(UPLOAD_ROOT, 'temp'),
  ]
  for (const dir of dirs) {
    await fs.mkdir(dir, { recursive: true })
  }
}
