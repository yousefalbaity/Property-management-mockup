import { AiAssistantClient } from '@/components/ai/ai-assistant-client'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'AI Assistant' }

export default function AiAssistantPage() {
  return <AiAssistantClient />
}
