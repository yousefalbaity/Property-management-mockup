'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, BrainCircuit, Lightbulb, AlertTriangle, CheckCircle, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import toast from 'react-hot-toast'

interface Message {
  role: 'user' | 'assistant'
  content: string
  confidence?: 'high' | 'medium' | 'low'
}

const SUGGESTED_QUESTIONS = [
  'Which property has the highest overdue amount?',
  'What is the expected income this month?',
  'How much will each stakeholder receive this quarter?',
  'What maintenance costs should we expect?',
  'Which units have repeated maintenance problems?',
  'What is the current vacancy rate?',
]

export function AiAssistantClient() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Hello! I am your property management AI assistant. I can answer questions about your properties, payments, tenants, maintenance, and financial performance. All answers are based on your actual data.',
      confidence: 'high',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendQuestion = async (question: string) => {
    if (!question.trim()) return
    setLoading(true)
    setInput('')
    setMessages((m) => [...m, { role: 'user', content: question }])

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)

      setMessages((m) => [...m, {
        role: 'assistant',
        content: json.data.answer,
        confidence: json.data.confidence,
      }])
    } catch (err) {
      toast.error('Failed to get answer')
      setMessages((m) => [...m, { role: 'assistant', content: 'Sorry, I could not process that request. Please try again.', confidence: 'low' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Assistant</h1>
          <p className="page-subtitle">Ask questions about your property data</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted rounded-full px-3 py-1.5">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Data-only mode
        </div>
      </div>

      {/* Suggested questions */}
      <div>
        <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
          <Lightbulb className="w-3.5 h-3.5" /> Try asking:
        </p>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => sendQuestion(q)}
              disabled={loading}
              className="text-xs px-3 py-1.5 rounded-full bg-muted hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat messages */}
      <Card>
        <CardContent className="p-0">
          <div className="h-[400px] overflow-y-auto scrollbar-thin p-4 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 mt-0.5">
                    <BrainCircuit className="w-4 h-4 text-white" />
                  </div>
                )}
                <div className={`max-w-[80%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                }`}>
                  {msg.content}
                  {msg.role === 'assistant' && msg.confidence && (
                    <div className={`flex items-center gap-1 mt-2 text-xs opacity-70`}>
                      {msg.confidence === 'high' && <CheckCircle className="w-3 h-3" />}
                      {msg.confidence === 'medium' && <Info className="w-3 h-3" />}
                      {msg.confidence === 'low' && <AlertTriangle className="w-3 h-3" />}
                      {msg.confidence} confidence
                    </div>
                  )}
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                    U
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <BrainCircuit className="w-4 h-4 text-white" />
                </div>
                <div className="bg-muted rounded-xl px-4 py-3">
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="border-t p-3 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendQuestion(input)}
              placeholder="Ask about your properties, payments, tenants..."
              className="flex-1 h-9 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              disabled={loading}
            />
            <Button size="icon" onClick={() => sendQuestion(input)} disabled={loading || !input.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
