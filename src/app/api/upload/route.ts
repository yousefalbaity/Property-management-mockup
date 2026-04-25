import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, apiSuccess, apiError, logAudit } from '@/lib/utils/api'
import { saveUploadedFile } from '@/lib/file-storage'

export async function POST(req: NextRequest) {
  const { error, session } = await requireAuth()
  if (error) return error

  const formData = await req.formData()
  const file = formData.get('file') as File | null
  const category = formData.get('category') as string ?? 'documents'
  const propertyName = formData.get('propertyName') as string | undefined
  const unitNumber = formData.get('unitNumber') as string | undefined
  const tenantId = formData.get('tenantId') as string | undefined
  const tenantName = formData.get('tenantName') as string | undefined
  const description = formData.get('description') as string | undefined

  // Entity associations
  const propertyId = formData.get('propertyId') as string | null
  const unitId = formData.get('unitId') as string | null
  const paymentId = formData.get('paymentId') as string | null
  const maintenanceId = formData.get('maintenanceId') as string | null
  const contractId = formData.get('contractId') as string | null
  const stakeholderId = formData.get('stakeholderId') as string | null
  const distributionId = formData.get('distributionId') as string | null

  if (!file) return apiError('No file provided')

  try {
    const result = await saveUploadedFile(file, {
      propertyName,
      unitNumber,
      tenantId,
      tenantName,
      category,
    })

    const document = await prisma.document.create({
      data: {
        name: result.name,
        originalName: result.originalName,
        mimeType: result.mimeType,
        size: result.size,
        path: result.path,
        category,
        description,
        uploadedById: (session!.user as any).id,
        propertyId,
        unitId,
        tenantId,
        paymentId,
        maintenanceId,
        contractId,
        stakeholderId,
        distributionId,
      },
    })

    await logAudit({
      userId: (session!.user as any).id,
      action: 'UPLOAD',
      entity: 'Document',
      entityId: document.id,
      details: `Uploaded: ${result.originalName}`,
    })

    return apiSuccess({ ...document, url: result.url }, 201)
  } catch (err) {
    return apiError(err instanceof Error ? err.message : 'Upload failed')
  }
}
