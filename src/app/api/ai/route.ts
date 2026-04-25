import { NextRequest } from 'next/server'
import { requireAuth, apiSuccess, apiError } from '@/lib/utils/api'
import { askAi } from '@/lib/services/ai'

export async function POST(req: NextRequest) {
  const { error } = await requireAuth(['ADMIN', 'STAFF'])
  if (error) return error

  const { question } = await req.json()
  if (!question?.trim()) return apiError('Question is required')
  if (question.length > 1000) return apiError('Question too long')

  const answer = await askAi({ question })
  return apiSuccess(answer)
}
