import fs from 'fs/promises'
import path from 'path'

const BACKUP_DIR = process.env.BACKUP_DIR ?? './backups'

export interface BackupResult {
  success: boolean
  filename?: string
  path?: string
  size?: number
  error?: string
}

export async function createDatabaseBackup(): Promise<BackupResult> {
  try {
    await fs.mkdir(BACKUP_DIR, { recursive: true })

    const dbUrl = process.env.DATABASE_URL ?? ''
    const dbPath = dbUrl.replace('file:', '').replace('./', process.cwd() + '/')

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const filename = `db-backup-${timestamp}.db`
    const destPath = path.join(BACKUP_DIR, filename)

    // Copy the SQLite database file
    await fs.copyFile(dbPath, destPath)

    const stat = await fs.stat(destPath)

    return {
      success: true,
      filename,
      path: destPath,
      size: stat.size,
    }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Backup failed',
    }
  }
}

export async function listBackups(): Promise<Array<{ filename: string; size: number; createdAt: Date }>> {
  try {
    await fs.mkdir(BACKUP_DIR, { recursive: true })
    const files = await fs.readdir(BACKUP_DIR)
    const backups = await Promise.all(
      files
        .filter((f) => f.endsWith('.db') || f.endsWith('.zip'))
        .map(async (f) => {
          const stat = await fs.stat(path.join(BACKUP_DIR, f))
          return { filename: f, size: stat.size, createdAt: stat.birthtime }
        })
    )
    return backups.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  } catch {
    return []
  }
}

export async function deleteOldBackups(retentionDays: number): Promise<number> {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - retentionDays)

  let deleted = 0
  try {
    const backups = await listBackups()
    for (const backup of backups) {
      if (backup.createdAt < cutoff) {
        await fs.unlink(path.join(BACKUP_DIR, backup.filename))
        deleted++
      }
    }
  } catch {
    // Non-critical
  }
  return deleted
}
